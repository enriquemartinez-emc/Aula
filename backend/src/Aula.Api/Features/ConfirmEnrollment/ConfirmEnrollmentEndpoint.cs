using System.Diagnostics;
using Aula.Api.Shared.Domain;
using Aula.Api.Shared.Http;
using Aula.Api.Shared.Persistence;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

namespace Aula.Api.Features.ConfirmEnrollment;

public static class ConfirmEnrollmentEndpoint
{
    public static IEndpointRouteBuilder MapConfirmEnrollment(this IEndpointRouteBuilder app)
    {
        app.MapPost("/api/students/{studentId:int}/enrollments", Handle)
            .WithName("ConfirmEnrollment")
            .WithTags("Enrollments")
            .WithSummary("Enroll the student in every requested course, or in none");

        return app;
    }

    private static async Task<
        Results<
            Ok<ConfirmEnrollmentResponse>,
            NotFound<RejectionResponse>,
            UnprocessableEntity<RejectionResponse>,
            Conflict<RejectionResponse>
        >
    > Handle(int studentId, ConfirmEnrollmentRequest request, AppDbContext db, CancellationToken ct)
    {
        // Load
        var studentRow = await db
            .Students.AsNoTracking()
            .Where(student => student.Id == studentId)
            .Select(student => new
            {
                student.Id,
                student.Name,
                student.CurrentSemester,
            })
            .SingleOrDefaultAsync(ct);

        var records = await db
            .CourseRecords.AsNoTracking()
            .Where(record => record.StudentId == studentId)
            .Select(record => new { record.CourseId, record.Status })
            .ToListAsync(ct);

        var courseRows = await db
            .Courses.AsNoTracking()
            .Select(course => new
            {
                course.Id,
                course.Code,
                course.Name,
                course.Credits,
                course.Semester,
                Prerequisites = course
                    .Prerequisites.Select(prerequisite => new PrerequisiteRef(
                        prerequisite.PrerequisiteCourseId,
                        prerequisite.Prerequisite.Code
                    ))
                    .ToList(),
                Meetings = course
                    .Meetings.Select(meeting => new
                    {
                        meeting.Day,
                        meeting.StartTime,
                        meeting.EndTime,
                    })
                    .ToList(),
            })
            .ToListAsync(ct);

        var catalog = courseRows
            .Select(row => new CourseCandidate(
                row.Id,
                row.Code,
                row.Name,
                row.Credits,
                row.Semester,
                row.Prerequisites,
                [
                    .. row.Meetings.Select(meeting =>
                    {
                        if (
                            !TimeSlot.TryCreate(
                                meeting.Day,
                                meeting.StartTime,
                                meeting.EndTime,
                                out var slot
                            )
                        )
                        {
                            throw new InvalidOperationException(
                                $"Course {row.Code} has an invalid persisted meeting."
                            );
                        }

                        return slot;
                    }),
                ]
            ))
            .ToList();

        StudentProfile? studentProfile = studentRow is null
            ? null
            : new StudentProfile(
                studentRow.Id,
                studentRow.Name,
                studentRow.CurrentSemester,
                [
                    .. records
                        .Where(record => record.Status == CourseRecordStatus.Passed)
                        .Select(record => new PassedCourse(record.CourseId)),
                ],
                records
                    .Where(record => record.Status == CourseRecordStatus.Enrolled)
                    .Select(record => record.CourseId)
                    .ToHashSet()
            );

        // Validate
        var outcome = EnrollmentRules.Validate(
            studentId,
            studentProfile,
            request.CourseIds,
            catalog
        );

        // Reject
        if (outcome is not EnrollmentOutcome.Validated validated)
        {
            return outcome switch
            {
                EnrollmentOutcome.StudentNotFound notFound => TypedResults.NotFound(
                    new RejectionResponse(nameof(EnrollmentOutcome.StudentNotFound), notFound)
                ),
                EnrollmentOutcome.NoCoursesRequested => TypedResults.UnprocessableEntity(
                    new RejectionResponse(nameof(EnrollmentOutcome.NoCoursesRequested))
                ),
                EnrollmentOutcome.CourseNotFound unknown => TypedResults.UnprocessableEntity(
                    new RejectionResponse(nameof(EnrollmentOutcome.CourseNotFound), unknown)
                ),
                EnrollmentOutcome.NotEligible ineligible => TypedResults.UnprocessableEntity(
                    new RejectionResponse(nameof(EnrollmentOutcome.NotEligible), ineligible)
                ),
                EnrollmentOutcome.ScheduleConflict conflict => TypedResults.Conflict(
                    new RejectionResponse(nameof(EnrollmentOutcome.ScheduleConflict), conflict)
                ),
                _ => throw new UnreachableException(),
            };
        }

        // Atomic commit: every seat and every record, or nothing. Leaving without CommitAsync rolls back.
        await using var transaction = await db.Database.BeginTransactionAsync(ct);

        // Seats are taken in ascending course id so concurrent batches lock rows in the same order.
        var fullCourseIds = new List<int>();
        foreach (var course in validated.Enrollment.Courses)
        {
            var seatTaken = await db.Database.ExecuteSqlInterpolatedAsync(
                $"""
                UPDATE "Courses"
                SET "EnrolledCount" = "EnrolledCount" + 1
                WHERE "Id" = {course.Id} AND "EnrolledCount" < "MaxCapacity"
                """,
                ct
            );

            if (seatTaken == 0)
            {
                fullCourseIds.Add(course.Id);
            }
        }

        if (fullCourseIds.Count > 0)
        {
            return TypedResults.Conflict(
                new RejectionResponse(nameof(CourseFull), new CourseFull(fullCourseIds))
            );
        }

        // Insert the record, or turn a failed one into an enrollment. Any other existing record (a
        // concurrent enrollment, a pass) writes nothing, which rolls the seats back too.
        var enrolled = nameof(CourseRecordStatus.Enrolled);
        var failed = nameof(CourseRecordStatus.Failed);
        var notRecordedIds = new List<int>();
        foreach (var course in validated.Enrollment.Courses)
        {
            var recorded = await db.Database.ExecuteSqlInterpolatedAsync(
                $"""
                INSERT INTO "CourseRecords" ("StudentId", "CourseId", "Status")
                VALUES ({studentId}, {course.Id}, {enrolled})
                ON CONFLICT ("StudentId", "CourseId") DO UPDATE SET "Status" = {enrolled}
                WHERE "CourseRecords"."Status" = {failed}
                """,
                ct
            );

            if (recorded == 0)
            {
                notRecordedIds.Add(course.Id);
            }
        }

        if (notRecordedIds.Count > 0)
        {
            return TypedResults.UnprocessableEntity(
                new RejectionResponse(
                    nameof(EnrollmentOutcome.NotEligible),
                    new EnrollmentOutcome.NotEligible(notRecordedIds)
                )
            );
        }

        await transaction.CommitAsync(ct);

        // Respond
        return TypedResults.Ok(
            new ConfirmEnrollmentResponse([
                .. validated.Enrollment.Courses.Select(course => new EnrolledCourseSummary(
                    course.Id,
                    course.Code
                )),
            ])
        );
    }
}

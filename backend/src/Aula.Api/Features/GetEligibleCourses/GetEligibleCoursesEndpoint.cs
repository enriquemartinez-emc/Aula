using System.Diagnostics;
using Aula.Api.Shared.Domain;
using Aula.Api.Shared.Http;
using Aula.Api.Shared.Persistence;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

namespace Aula.Api.Features.GetEligibleCourses;

public static class GetEligibleCoursesEndpoint
{
    public static IEndpointRouteBuilder MapGetEligibleCourses(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/students/{studentId:int}/eligible-courses", Handle)
            .WithName("GetEligibleCourses")
            .WithTags("Courses")
            .WithSummary("Courses the student is allowed to take");

        return app;
    }

    private static async Task<
        Results<Ok<GetEligibleCoursesResponse>, NotFound<RejectionResponse>>
    > Handle(int studentId, AppDbContext db, CancellationToken ct)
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

        var passedCourses = records
            .Where(record => record.Status == CourseRecordStatus.Passed)
            .Select(record => new PassedCourse(record.CourseId))
            .ToList();

        var enrolledCourseIds = records
            .Where(record => record.Status == CourseRecordStatus.Enrolled)
            .Select(record => record.CourseId)
            .ToHashSet();

        StudentProfile? studentProfile = studentRow is null
            ? null
            : new StudentProfile(
                studentRow.Id,
                studentRow.Name,
                studentRow.CurrentSemester,
                passedCourses,
                enrolledCourseIds
            );

        // Validate
        var outcome = EligibilityRules.Evaluate(studentId, studentProfile, catalog);

        // Reject
        if (outcome is not EligibilityOutcome.Eligible eligible)
        {
            return outcome switch
            {
                EligibilityOutcome.StudentNotFound notFound => TypedResults.NotFound(
                    new RejectionResponse(nameof(EligibilityOutcome.StudentNotFound), notFound)
                ),
                _ => throw new UnreachableException(),
            };
        }

        // Respond
        var courseSummaries = eligible
            .Courses.Select(eligibleCourse => eligibleCourse.Course)
            .Select(course => new EligibleCourseSummary(
                course.Id,
                course.Code,
                course.Name,
                course.Credits,
                course.Semester,
                [.. course.Prerequisites.Select(prerequisite => prerequisite.Code)],
                [
                    .. course.Meetings.Select(slot => new MeetingSummary(
                        slot.Day,
                        slot.Start,
                        slot.End
                    )),
                ]
            ))
            .ToList();

        var studentSummary = new StudentSummary(
            eligible.Student.Id,
            eligible.Student.Name,
            eligible.Student.CurrentSemester
        );

        return TypedResults.Ok(new GetEligibleCoursesResponse(studentSummary, courseSummaries));
    }
}

using System.Diagnostics;
using System.Security.Claims;
using Aula.Api.Shared.Auth;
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
        app.MapGet("/api/me/eligible-courses", Handle)
            .WithName("GetEligibleCourses")
            .WithTags("Courses")
            .WithSummary("Courses the student is allowed to take")
            .RequireAuthorization()
            .Produces<RejectionResponse>(StatusCodes.Status401Unauthorized);

        return app;
    }

    private static async Task<
        Results<Ok<GetEligibleCoursesResponse>, NotFound<RejectionResponse>>
    > Handle(ClaimsPrincipal user, AppDbContext db, CancellationToken ct)
    {
        var studentId = user.GetStudentId();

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
            .Select(record => new
            {
                record.CourseId,
                record.Status,
                record.SectionId,
            })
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
                SeatsLeft = course.MaxCapacity - course.EnrolledCount,
                Prerequisites = course
                    .Prerequisites.Select(prerequisite => new PrerequisiteRef(
                        prerequisite.PrerequisiteCourseId,
                        prerequisite.Prerequisite.Code
                    ))
                    .ToList(),
                Sections = course
                    .Sections.Select(section => new
                    {
                        section.Id,
                        Meetings = section
                            .Meetings.Select(meeting => new
                            {
                                meeting.Day,
                                meeting.StartTime,
                                meeting.EndTime,
                            })
                            .ToList(),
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
                    .. row.Sections.Select(section => new OfferedSection(
                        section.Id,
                        [
                            .. section.Meetings.Select(meeting =>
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
                    )),
                ]
            ))
            .ToList();

        var passedCourses = records
            .Where(record => record.Status == CourseRecordStatus.Passed)
            .Select(record => new PassedCourse(record.CourseId))
            .ToList();

        var enrolledSections = records
            .Where(record => record is { Status: CourseRecordStatus.Enrolled, SectionId: not null })
            .Select(record => new EnrolledSection(record.CourseId, record.SectionId!.Value))
            .ToList();

        StudentProfile? studentProfile = studentRow is null
            ? null
            : new StudentProfile(
                studentRow.Id,
                studentRow.Name,
                studentRow.CurrentSemester,
                passedCourses,
                enrolledSections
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
        var seatsLeftByCourse = courseRows.ToDictionary(row => row.Id, row => row.SeatsLeft);

        var courseSummaries = eligible
            .Courses.Select(eligibleCourse => eligibleCourse.Course)
            .Select(course => new EligibleCourseSummary(
                course.Id,
                course.Code,
                course.Name,
                course.Credits,
                course.Semester,
                [.. course.Prerequisites.Select(prerequisite => prerequisite.Code)],
                seatsLeftByCourse[course.Id],
                [.. course.Sections.Select(ToSummary)]
            ))
            .ToList();

        var catalogById = catalog.ToDictionary(course => course.Id);
        var enrolledSummaries = eligible
            .Student.Enrolled.OrderBy(enrolled => enrolled.CourseId)
            .Select(enrolled =>
            {
                var course = catalogById[enrolled.CourseId];
                var section = course.Sections.Single(section => section.Id == enrolled.SectionId);
                return new EnrolledSectionSummary(
                    course.Id,
                    course.Code,
                    course.Name,
                    section.Id,
                    ToSummary(section).Meetings
                );
            })
            .ToList();

        var studentSummary = new StudentSummary(
            eligible.Student.Id,
            eligible.Student.Name,
            eligible.Student.CurrentSemester
        );

        return TypedResults.Ok(
            new GetEligibleCoursesResponse(studentSummary, courseSummaries, enrolledSummaries)
        );
    }

    private static SectionSummary ToSummary(OfferedSection section) =>
        new(
            section.Id,
            [.. section.Meetings.Select(slot => new MeetingSummary(slot.Day, slot.Start, slot.End))]
        );
}

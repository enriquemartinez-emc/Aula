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
            .Where(s => s.Id == studentId)
            .Select(s => new
            {
                s.Id,
                s.Name,
                s.CurrentSemester,
            })
            .SingleOrDefaultAsync(ct);

        var records = await db
            .CourseRecords.AsNoTracking()
            .Where(r => r.StudentId == studentId)
            .Select(r => new { r.CourseId, r.Status })
            .ToListAsync(ct);

        var courseRows = await db
            .Courses.AsNoTracking()
            .Select(c => new
            {
                c.Id,
                c.Code,
                c.Name,
                c.Credits,
                c.Semester,
                Prerequisites = c
                    .Prerequisites.Select(p => new PrerequisiteRef(
                        p.PrerequisiteCourseId,
                        p.Prerequisite.Code
                    ))
                    .ToList(),
                Meetings = c
                    .Meetings.Select(m => new
                    {
                        m.Day,
                        m.StartTime,
                        m.EndTime,
                    })
                    .ToList(),
            })
            .ToListAsync(ct);

        var catalog = courseRows
            .Select(c => new CourseCandidate(
                c.Id,
                c.Code,
                c.Name,
                c.Credits,
                c.Semester,
                c.Prerequisites,
                [
                    .. c.Meetings.Select(m =>
                        TimeSlot.TryCreate(m.Day, m.StartTime, m.EndTime, out var slot)
                            ? slot
                            : throw new InvalidOperationException(
                                $"Course {c.Code} has an invalid persisted meeting."
                            )
                    ),
                ]
            ))
            .ToList();

        StudentProfile? student = studentRow is null
            ? null
            : new StudentProfile(
                studentRow.Id,
                studentRow.Name,
                studentRow.CurrentSemester,
                [
                    .. records
                        .Where(r => r.Status == CourseRecordStatus.Passed)
                        .Select(r => new PassedCourse(r.CourseId)),
                ],
                records
                    .Where(r => r.Status == CourseRecordStatus.Enrolled)
                    .Select(r => r.CourseId)
                    .ToHashSet()
            );

        // Validate
        var outcome = EligibilityRules.Evaluate(studentId, student, catalog);

        // Pattern-match rejection, then respond
        return outcome switch
        {
            EligibilityOutcome.StudentNotFound notFound => TypedResults.NotFound(
                new RejectionResponse(nameof(EligibilityOutcome.StudentNotFound), notFound)
            ),
            EligibilityOutcome.Eligible eligible => TypedResults.Ok(
                new GetEligibleCoursesResponse(
                    new StudentSummary(
                        eligible.Student.Id,
                        eligible.Student.Name,
                        eligible.Student.CurrentSemester
                    ),
                    [
                        .. eligible.Courses.Select(e => new EligibleCourseSummary(
                            e.Course.Id,
                            e.Course.Code,
                            e.Course.Name,
                            e.Course.Credits,
                            e.Course.Semester,
                            [.. e.Course.Prerequisites.Select(p => p.Code)],
                            [
                                .. e.Course.Meetings.Select(m => new MeetingSummary(
                                    m.Day,
                                    m.Start,
                                    m.End
                                )),
                            ]
                        )),
                    ]
                )
            ),
            _ => throw new UnreachableException(),
        };
    }
}

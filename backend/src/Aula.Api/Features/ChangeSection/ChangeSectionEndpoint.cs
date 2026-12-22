using System.Diagnostics;
using System.Security.Claims;
using Aula.Api.Shared.Auth;
using Aula.Api.Shared.Domain;
using Aula.Api.Shared.Http;
using Aula.Api.Shared.Persistence;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

namespace Aula.Api.Features.ChangeSection;

public static class ChangeSectionEndpoint
{
    public static IEndpointRouteBuilder MapChangeSection(this IEndpointRouteBuilder app)
    {
        app.MapPut("/api/me/enrollments/{courseId:int}", Handle)
            .WithName("ChangeSection")
            .WithTags("Enrollments")
            .WithSummary("Move an enrolled course to another of its sections")
            .RequireAuthorization()
            .Produces<RejectionResponse>(StatusCodes.Status401Unauthorized);

        return app;
    }

    private static async Task<
        Results<
            NoContent,
            NotFound<RejectionResponse>,
            UnprocessableEntity<RejectionResponse>,
            Conflict<RejectionResponse>
        >
    > Handle(
        int courseId,
        ChangeSectionRequest request,
        ClaimsPrincipal user,
        AppDbContext db,
        CancellationToken ct
    )
    {
        var studentId = user.GetStudentId();

        // Leaving without CommitAsync rolls back.
        await using var transaction = await db.Database.BeginTransactionAsync(ct);
        await db.LockStudentAsync(studentId, ct);

        // Load
        var sectionRows = await db
            .CourseSections.AsNoTracking()
            .Where(section => section.CourseId == courseId)
            .Select(section => new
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
            .ToListAsync(ct);

        var enrolledRows = await db
            .CourseRecords.AsNoTracking()
            .Where(record =>
                record.StudentId == studentId
                && record.Status == CourseRecordStatus.Enrolled
                && record.SectionId != null
            )
            .Select(record => new
            {
                record.CourseId,
                SectionId = record.SectionId!.Value,
                Meetings = record
                    .Section!.Meetings.Select(meeting => new
                    {
                        meeting.Day,
                        meeting.StartTime,
                        meeting.EndTime,
                    })
                    .ToList(),
            })
            .ToListAsync(ct);

        var sections = sectionRows
            .Select(row => new OfferedSection(
                row.Id,
                [.. row.Meetings.Select(m => TimeSlot.FromPersisted(m.Day, m.StartTime, m.EndTime))]
            ))
            .ToList();

        var enrolled = enrolledRows
            .Select(row => new EnrolledSchedule(
                row.CourseId,
                row.SectionId,
                [.. row.Meetings.Select(m => TimeSlot.FromPersisted(m.Day, m.StartTime, m.EndTime))]
            ))
            .ToList();

        // Validate
        var outcome = ChangeSectionRules.Validate(courseId, request.SectionId, sections, enrolled);

        // Reject
        if (outcome is not ChangeSectionOutcome.Validated change)
        {
            return outcome switch
            {
                ChangeSectionOutcome.NotEnrolled notEnrolled => TypedResults.NotFound(
                    new RejectionResponse(nameof(ChangeSectionOutcome.NotEnrolled), notEnrolled)
                ),
                ChangeSectionOutcome.SectionNotFound unknown => TypedResults.UnprocessableEntity(
                    new RejectionResponse(nameof(ChangeSectionOutcome.SectionNotFound), unknown)
                ),
                ChangeSectionOutcome.ScheduleConflict conflict => TypedResults.Conflict(
                    new RejectionResponse(nameof(ChangeSectionOutcome.ScheduleConflict), conflict)
                ),
                _ => throw new UnreachableException(),
            };
        }

        // Atomic commit: only the section changes; the seat stays taken.
        var enrolledStatus = nameof(CourseRecordStatus.Enrolled);
        await db.Database.ExecuteSqlInterpolatedAsync(
            $"""
            UPDATE "CourseRecords"
            SET "SectionId" = {change.SectionId}
            WHERE "StudentId" = {studentId} AND "CourseId" = {change.CourseId} AND "Status" = {enrolledStatus}
            """,
            ct
        );
        await transaction.CommitAsync(ct);

        // Respond
        return TypedResults.NoContent();
    }
}

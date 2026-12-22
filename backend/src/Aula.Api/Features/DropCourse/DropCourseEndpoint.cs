using System.Security.Claims;
using Aula.Api.Shared.Auth;
using Aula.Api.Shared.Http;
using Aula.Api.Shared.Persistence;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

namespace Aula.Api.Features.DropCourse;

public static class DropCourseEndpoint
{
    public static IEndpointRouteBuilder MapDropCourse(this IEndpointRouteBuilder app)
    {
        app.MapDelete("/api/me/enrollments/{courseId:int}", Handle)
            .WithName("DropCourse")
            .WithTags("Enrollments")
            .WithSummary("Drop an enrolled course and free its seat")
            .RequireAuthorization()
            .Produces<RejectionResponse>(StatusCodes.Status401Unauthorized);

        return app;
    }

    private static async Task<Results<NoContent, NotFound<RejectionResponse>>> Handle(
        int courseId,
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
        var enrollment = await db
            .CourseRecords.AsNoTracking()
            .Where(record =>
                record.StudentId == studentId
                && record.CourseId == courseId
                && record.Status == CourseRecordStatus.Enrolled
            )
            .Select(record => new CurrentEnrollment(record.CourseId, record.FailedBefore))
            .SingleOrDefaultAsync(ct);

        // Validate
        var outcome = DropRules.Validate(courseId, enrollment);

        // Reject
        if (outcome is not DropOutcome.Validated drop)
        {
            return TypedResults.NotFound(
                new RejectionResponse(nameof(DropOutcome.NotEnrolled), outcome)
            );
        }

        // Atomic commit: the record and the seat together.
        var enrolled = nameof(CourseRecordStatus.Enrolled);
        var failed = nameof(CourseRecordStatus.Failed);
        var removed = drop.RestoresFailedRecord
            ? await db.Database.ExecuteSqlInterpolatedAsync(
                $"""
                UPDATE "CourseRecords"
                SET "Status" = {failed}, "SectionId" = NULL, "FailedBefore" = FALSE
                WHERE "StudentId" = {studentId} AND "CourseId" = {courseId} AND "Status" = {enrolled}
                """,
                ct
            )
            : await db.Database.ExecuteSqlInterpolatedAsync(
                $"""
                DELETE FROM "CourseRecords"
                WHERE "StudentId" = {studentId} AND "CourseId" = {courseId} AND "Status" = {enrolled}
                """,
                ct
            );

        // The seat is released only for a record this request actually removed.
        if (removed == 1)
        {
            await db.Database.ExecuteSqlInterpolatedAsync(
                $"""
                UPDATE "Courses"
                SET "EnrolledCount" = "EnrolledCount" - 1
                WHERE "Id" = {courseId} AND "EnrolledCount" > 0
                """,
                ct
            );
        }

        await transaction.CommitAsync(ct);

        // Respond
        return TypedResults.NoContent();
    }
}

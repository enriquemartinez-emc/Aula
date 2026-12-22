using System.Diagnostics;
using Aula.Api.Shared.Http;
using Aula.Api.Shared.Persistence;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

namespace Aula.Api.Features.Admin.RecordGrade;

public static class RecordGradeEndpoint
{
    public static IEndpointRouteBuilder MapRecordGrade(this IEndpointRouteBuilder app)
    {
        app.MapPut("/students/{studentId:int}/grades/{courseId:int}", Handle)
            .WithName("RecordGrade")
            .WithTags("Admin")
            .WithSummary("Pass or fail an enrolled course, ending the enrollment");

        return app;
    }

    private static async Task<Results<NoContent, NotFound<RejectionResponse>>> Handle(
        int studentId,
        int courseId,
        RecordGradeRequest request,
        AppDbContext db,
        CancellationToken ct
    )
    {
        // The same lock as the student's own writes, so a grade and a drop can't both apply.
        // Leaving without CommitAsync rolls back.
        await using var transaction = await db.Database.BeginTransactionAsync(ct);
        await db.LockStudentAsync(studentId, ct);

        // Load
        var student = await db
            .Students.AsNoTracking()
            .Where(s => s.Id == studentId)
            .Select(s => new GradingSubject(
                s.Id,
                s.Records.Any(record =>
                    record.CourseId == courseId && record.Status == CourseRecordStatus.Enrolled
                )
            ))
            .SingleOrDefaultAsync(ct);

        // Validate
        var outcome = GradingRules.Validate(studentId, courseId, student, request.Result);

        // Reject
        if (outcome is not GradingOutcome.Validated grade)
        {
            return outcome switch
            {
                GradingOutcome.StudentNotFound notFound => TypedResults.NotFound(
                    new RejectionResponse(nameof(GradingOutcome.StudentNotFound), notFound)
                ),
                GradingOutcome.NotEnrolled notEnrolled => TypedResults.NotFound(
                    new RejectionResponse(nameof(GradingOutcome.NotEnrolled), notEnrolled)
                ),
                _ => throw new UnreachableException(),
            };
        }

        // Atomic commit: the record and the seat together.
        var enrolled = nameof(CourseRecordStatus.Enrolled);
        var status = grade.Result switch
        {
            GradeResult.Passed => nameof(CourseRecordStatus.Passed),
            GradeResult.Failed => nameof(CourseRecordStatus.Failed),
            _ => throw new UnreachableException(),
        };
        var graded = await db.Database.ExecuteSqlInterpolatedAsync(
            $"""
            UPDATE "CourseRecords"
            SET "Status" = {status}, "SectionId" = NULL, "FailedBefore" = FALSE
            WHERE "StudentId" = {studentId} AND "CourseId" = {courseId} AND "Status" = {enrolled}
            """,
            ct
        );

        // The seat is released only for an enrollment this request actually ended.
        if (graded == 1)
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

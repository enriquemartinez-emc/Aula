using System.Diagnostics;
using Aula.Api.Shared.Http;
using Aula.Api.Shared.Persistence;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

namespace Aula.Api.Features.Admin.SetSemester;

public static class SetSemesterEndpoint
{
    public static IEndpointRouteBuilder MapSetSemester(this IEndpointRouteBuilder app)
    {
        app.MapPut("/students/{studentId:int}/semester", Handle)
            .WithName("SetSemester")
            .WithTags("Admin")
            .WithSummary("Move a student forward to a later semester");

        return app;
    }

    private static async Task<
        Results<NoContent, NotFound<RejectionResponse>, UnprocessableEntity<RejectionResponse>>
    > Handle(int studentId, SetSemesterRequest request, AppDbContext db, CancellationToken ct)
    {
        // Locked so two admins can't move a student backwards between them.
        // Leaving without CommitAsync rolls back.
        await using var transaction = await db.Database.BeginTransactionAsync(ct);
        await db.LockStudentAsync(studentId, ct);

        // Load
        var currentSemester = await db
            .Students.AsNoTracking()
            .Where(student => student.Id == studentId)
            .Select(student => (int?)student.CurrentSemester)
            .SingleOrDefaultAsync(ct);
        var lastSemester = await db.Courses.MaxAsync(course => (int?)course.Semester, ct) ?? 1;

        // Validate
        var outcome = SemesterRules.Validate(
            studentId,
            currentSemester,
            request.Semester,
            lastSemester
        );

        // Reject
        if (outcome is not SemesterOutcome.Validated change)
        {
            return outcome switch
            {
                SemesterOutcome.StudentNotFound notFound => TypedResults.NotFound(
                    new RejectionResponse(nameof(SemesterOutcome.StudentNotFound), notFound)
                ),
                SemesterOutcome.InvalidSemester invalid => TypedResults.UnprocessableEntity(
                    new RejectionResponse(nameof(SemesterOutcome.InvalidSemester), invalid)
                ),
                _ => throw new UnreachableException(),
            };
        }

        // Commit
        await db.Database.ExecuteSqlInterpolatedAsync(
            $"""
            UPDATE "Students" SET "CurrentSemester" = {change.Semester} WHERE "Id" = {change.StudentId}
            """,
            ct
        );
        await transaction.CommitAsync(ct);

        // Respond
        return TypedResults.NoContent();
    }
}

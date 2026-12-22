using Aula.Api.Shared.Persistence;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

namespace Aula.Api.Features.Admin.GetStudents;

public static class GetStudentsEndpoint
{
    public static IEndpointRouteBuilder MapGetStudents(this IEndpointRouteBuilder app)
    {
        app.MapGet("/students", Handle)
            .WithName("GetStudents")
            .WithTags("Admin")
            .WithSummary("One page of students, by name, optionally searched and filtered");

        return app;
    }

    private static async Task<Ok<GetStudentsResponse>> Handle(
        string? search,
        int? page,
        bool? toGrade,
        AppDbContext db,
        CancellationToken ct
    )
    {
        var query = StudentListRules.Normalize(search, page, toGrade);

        var matching = db.Students.AsNoTracking();
        if (query.Search is { } term)
        {
            // Emails are stored lower-case already.
            matching = matching.Where(student =>
                student.Name.ToLower().Contains(term) || student.Email.Contains(term)
            );
        }

        if (query.OnlyToGrade)
        {
            matching = matching.Where(student =>
                student.Records.Any(record => record.Status == CourseRecordStatus.Enrolled)
            );
        }

        var total = await matching.CountAsync(ct);
        var students = await matching
            .OrderBy(student => student.Name)
            .ThenBy(student => student.Id)
            .Skip(query.Skip)
            .Take(StudentListQuery.PageSize)
            .Select(student => new StudentRow(
                student.Id,
                student.Name,
                student.Email,
                student.CurrentSemester,
                student.Records.Count(record => record.Status == CourseRecordStatus.Enrolled)
            ))
            .ToListAsync(ct);

        return TypedResults.Ok(
            new GetStudentsResponse(students, total, query.Page, StudentListQuery.PageSize)
        );
    }
}

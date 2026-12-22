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
            .WithSummary("Every student with their semester and enrolled courses");

        return app;
    }

    private static async Task<Ok<GetStudentsResponse>> Handle(AppDbContext db, CancellationToken ct)
    {
        var students = await db
            .Students.AsNoTracking()
            .OrderBy(student => student.Name)
            .ThenBy(student => student.Id)
            .Select(student => new StudentOverview(
                student.Id,
                student.Name,
                student.Email,
                student.CurrentSemester,
                student
                    .Records.Where(record => record.Status == CourseRecordStatus.Enrolled)
                    .OrderBy(record => record.Course.Code)
                    .Select(record => new GradableCourse(
                        record.CourseId,
                        record.Course.Code,
                        record.Course.Name,
                        record.Course.Semester
                    ))
                    .ToList()
            ))
            .ToListAsync(ct);

        var lastSemester = await db.Courses.MaxAsync(course => (int?)course.Semester, ct) ?? 1;

        return TypedResults.Ok(new GetStudentsResponse(lastSemester, students));
    }
}

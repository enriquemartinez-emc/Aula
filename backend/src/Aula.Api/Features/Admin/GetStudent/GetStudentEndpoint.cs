using Aula.Api.Shared.Http;
using Aula.Api.Shared.Persistence;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

namespace Aula.Api.Features.Admin.GetStudent;

public static class GetStudentEndpoint
{
    public static IEndpointRouteBuilder MapGetStudent(this IEndpointRouteBuilder app)
    {
        app.MapGet("/students/{studentId:int}", Handle)
            .WithName("GetStudent")
            .WithTags("Admin")
            .WithSummary("A student with their semester and the courses to grade");

        return app;
    }

    private static async Task<Results<Ok<GetStudentResponse>, NotFound<RejectionResponse>>> Handle(
        int studentId,
        AppDbContext db,
        CancellationToken ct
    )
    {
        var lastSemester = await db.Courses.MaxAsync(course => (int?)course.Semester, ct) ?? 1;

        var student = await db
            .Students.AsNoTracking()
            .Where(s => s.Id == studentId)
            .Select(s => new GetStudentResponse(
                s.Id,
                s.Name,
                s.Email,
                s.CurrentSemester,
                lastSemester,
                s.Records.Where(record => record.Status == CourseRecordStatus.Enrolled)
                    .OrderBy(record => record.Course.Code)
                    .Select(record => new GradableCourse(
                        record.CourseId,
                        record.Course.Code,
                        record.Course.Name,
                        record.Course.Semester
                    ))
                    .ToList()
            ))
            .SingleOrDefaultAsync(ct);

        return student is null
            ? TypedResults.NotFound(
                new RejectionResponse(nameof(StudentNotFound), new StudentNotFound(studentId))
            )
            : TypedResults.Ok(student);
    }
}

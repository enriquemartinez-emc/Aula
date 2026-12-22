namespace Aula.Api.Features.Admin.GetStudents;

/// <param name="Total">Students matching the search and filter, across every page.</param>
public sealed record GetStudentsResponse(
    IReadOnlyList<StudentRow> Students,
    int Total,
    int Page,
    int PageSize
);

public sealed record StudentRow(
    int Id,
    string Name,
    string Email,
    int CurrentSemester,
    int CoursesToGrade
);

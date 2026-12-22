namespace Aula.Api.Features.Admin.GetStudents;

/// <param name="LastSemester">The last semester any course belongs to: nobody can be moved past it.</param>
public sealed record GetStudentsResponse(int LastSemester, IReadOnlyList<StudentOverview> Students);

public sealed record StudentOverview(
    int Id,
    string Name,
    string Email,
    int CurrentSemester,
    IReadOnlyList<GradableCourse> Enrolled
);

/// <summary>A course the student is enrolled in, and so can be graded.</summary>
public sealed record GradableCourse(int CourseId, string Code, string Name, int Semester);

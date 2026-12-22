namespace Aula.Api.Features.Admin.GetStudent;

/// <param name="LastSemester">The last semester any course belongs to: nobody can be moved past it.</param>
public sealed record GetStudentResponse(
    int Id,
    string Name,
    string Email,
    int CurrentSemester,
    int LastSemester,
    IReadOnlyList<GradableCourse> Enrolled
);

/// <summary>A course the student is enrolled in, and so can be graded.</summary>
public sealed record GradableCourse(int CourseId, string Code, string Name, int Semester);

public sealed record StudentNotFound(int StudentId);

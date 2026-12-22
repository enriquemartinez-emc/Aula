namespace Aula.Api.Features.GetCurrentStudent;

public sealed record GetCurrentStudentResponse(
    int Id,
    string Name,
    string Email,
    int CurrentSemester
);

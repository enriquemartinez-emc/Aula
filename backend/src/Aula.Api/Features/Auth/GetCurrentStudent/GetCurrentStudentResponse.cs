namespace Aula.Api.Features.Auth.GetCurrentStudent;

public sealed record GetCurrentStudentResponse(
    int Id,
    string Name,
    string Email,
    int CurrentSemester
);

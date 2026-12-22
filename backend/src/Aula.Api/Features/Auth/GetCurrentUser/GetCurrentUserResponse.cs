using Aula.Api.Shared.Auth;

namespace Aula.Api.Features.Auth.GetCurrentUser;

/// <summary><paramref name="CurrentSemester"/> is null for an admin.</summary>
public sealed record GetCurrentUserResponse(
    int Id,
    string Name,
    string Email,
    Role Role,
    int? CurrentSemester
);

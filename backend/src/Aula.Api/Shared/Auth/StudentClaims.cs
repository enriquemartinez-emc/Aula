using System.Globalization;
using System.Security.Claims;
using Microsoft.AspNetCore.Authentication.Cookies;

namespace Aula.Api.Shared.Auth;

/// <summary>The signed-in student's identity: written at login, read by every protected slice.</summary>
public static class StudentClaims
{
    public static ClaimsPrincipal CreatePrincipal(int studentId) =>
        new(
            new ClaimsIdentity(
                [
                    new Claim(
                        ClaimTypes.NameIdentifier,
                        studentId.ToString(CultureInfo.InvariantCulture)
                    ),
                ],
                CookieAuthenticationDefaults.AuthenticationScheme
            )
        );

    /// <summary>Only for endpoints that require authorization, where the claim always exists.</summary>
    public static int GetStudentId(this ClaimsPrincipal user) =>
        int.TryParse(
            user.FindFirstValue(ClaimTypes.NameIdentifier),
            CultureInfo.InvariantCulture,
            out var id
        )
            ? id
            : throw new InvalidOperationException("The session carries no student id.");
}

using System.Globalization;
using System.Security.Claims;
using Microsoft.AspNetCore.Authentication.Cookies;

namespace Aula.Api.Shared.Auth;

/// <summary>The signed-in account's identity: written at login, read by every protected slice.</summary>
public static class SessionClaims
{
    public static ClaimsPrincipal CreatePrincipal(int accountId, Role role) =>
        new(
            new ClaimsIdentity(
                [
                    new Claim(
                        ClaimTypes.NameIdentifier,
                        accountId.ToString(CultureInfo.InvariantCulture)
                    ),
                    new Claim(ClaimTypes.Role, role.ToString()),
                ],
                CookieAuthenticationDefaults.AuthenticationScheme
            )
        );

    /// <summary>Only for endpoints that require a session, where the claim always exists.</summary>
    public static Role GetRole(this ClaimsPrincipal user) =>
        Enum.TryParse<Role>(user.FindFirstValue(ClaimTypes.Role), out var role)
            ? role
            : throw new InvalidOperationException("The session carries no role.");

    /// <summary>A student's or an admin's id, depending on the role: the two are numbered separately.</summary>
    public static int GetAccountId(this ClaimsPrincipal user) =>
        int.TryParse(
            user.FindFirstValue(ClaimTypes.NameIdentifier),
            CultureInfo.InvariantCulture,
            out var id
        )
            ? id
            : throw new InvalidOperationException("The session carries no account id.");

    /// <summary>Refuses an admin session, whose id would otherwise pass for a student's.</summary>
    public static int GetStudentId(this ClaimsPrincipal user) =>
        user.GetRole() == Role.Student
            ? user.GetAccountId()
            : throw new InvalidOperationException("The session isn't a student's.");
}

using Aula.Api.Features.Auth.GetCurrentStudent;
using Aula.Api.Features.Auth.Login;
using Aula.Api.Features.Auth.Logout;

namespace Aula.Api.Features.Auth;

/// <summary>Signing in and out. Each endpoint says for itself whether it needs a session.</summary>
public static class AuthEndpoints
{
    public static IEndpointRouteBuilder MapAuth(this IEndpointRouteBuilder api)
    {
        var auth = api.MapGroup("/auth");
        auth.MapLogin();
        auth.MapLogout();
        auth.MapGetCurrentStudent();

        return api;
    }
}

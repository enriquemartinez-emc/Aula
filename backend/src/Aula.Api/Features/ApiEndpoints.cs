using Aula.Api.Features.ChangeSection;
using Aula.Api.Features.ConfirmEnrollment;
using Aula.Api.Features.DropCourse;
using Aula.Api.Features.GetCurrentStudent;
using Aula.Api.Features.GetEligibleCourses;
using Aula.Api.Features.Login;
using Aula.Api.Features.Logout;
using Aula.Api.Shared.Auth;

namespace Aula.Api.Features;

/// <summary>
/// The API's route table. A new slice is added here, in the group that fits who may call it;
/// its name, summary and responses stay in the slice.
/// </summary>
public static class ApiEndpoints
{
    public static IEndpointRouteBuilder MapApiEndpoints(this IEndpointRouteBuilder app)
    {
        var api = app.MapGroup("/api");

        // Signing in and out. Each endpoint says whether it needs a session.
        var auth = api.MapGroup("/auth");
        auth.MapLogin();
        auth.MapLogout();
        auth.MapGetCurrentStudent();

        // The signed-in student's own data. Everything in this group requires a session.
        var me = api.MapGroup("/me").RequireSession();
        me.MapGetEligibleCourses();
        me.MapConfirmEnrollment();
        me.MapChangeSection();
        me.MapDropCourse();

        return app;
    }
}

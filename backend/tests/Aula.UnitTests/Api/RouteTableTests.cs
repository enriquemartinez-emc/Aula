using Aula.Api.Features;
using Aula.Api.Shared.Auth;
using Aula.Api.Shared.Http;
using Aula.Api.Shared.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Routing;

namespace Aula.UnitTests.Api;

/// <summary>Builds the app from its own setup methods, without starting it or touching a database.</summary>
public sealed class RouteTableTests
{
    private static IReadOnlyList<(string Route, string Access)> Routes()
    {
        var builder = WebApplication.CreateBuilder();
        builder.Configuration["ConnectionStrings:aula"] = "Host=unused";
        builder.AddPersistence();
        builder.AddHttpApi();
        builder.AddCookieSessions();

        var app = builder.Build();
        app.MapApiEndpoints();

        return
        [
            .. ((IEndpointRouteBuilder)app)
                .DataSources.SelectMany(source => source.Endpoints)
                .Cast<RouteEndpoint>()
                .Select(endpoint =>
                    (
                        Route: $"{endpoint.Metadata.GetRequiredMetadata<IHttpMethodMetadata>().HttpMethods[0]} {endpoint.RoutePattern.RawText}",
                        Access: Access(endpoint.Metadata.GetOrderedMetadata<IAuthorizeData>())
                    )
                )
                .OrderBy(route => route.Route, StringComparer.Ordinal),
        ];
    }

    private static string Access(IReadOnlyList<IAuthorizeData> requirements) =>
        requirements.Count == 0
            ? "anyone"
            : requirements.Select(r => r.Policy).SingleOrDefault(policy => policy is not null)
                ?? "signed in";

    // A new endpoint has to be added here, which makes "who may call it" a deliberate choice.
    [Fact]
    public void Every_endpoint_is_listed_with_who_may_call_it()
    {
        Assert.Equal(
            [
                ("DELETE /api/me/enrollments/{courseId:int}", AuthSetup.StudentPolicy),
                ("GET /api/admin/students", AuthSetup.AdminPolicy),
                ("GET /api/admin/students/{studentId:int}", AuthSetup.AdminPolicy),
                ("GET /api/auth/me", "signed in"),
                ("GET /api/me/eligible-courses", AuthSetup.StudentPolicy),
                ("POST /api/auth/login", "anyone"),
                ("POST /api/auth/logout", "anyone"),
                ("POST /api/me/enrollments", AuthSetup.StudentPolicy),
                (
                    "PUT /api/admin/students/{studentId:int}/grades/{courseId:int}",
                    AuthSetup.AdminPolicy
                ),
                ("PUT /api/admin/students/{studentId:int}/semester", AuthSetup.AdminPolicy),
                ("PUT /api/me/enrollments/{courseId:int}", AuthSetup.StudentPolicy),
            ],
            Routes()
        );
    }
}

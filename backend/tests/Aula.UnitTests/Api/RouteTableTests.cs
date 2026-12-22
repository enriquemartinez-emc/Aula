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
    private static IReadOnlyList<(string Route, bool NeedsSession)> Routes()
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
                        NeedsSession: endpoint.Metadata.GetMetadata<IAuthorizeData>() is not null
                    )
                )
                .OrderBy(route => route.Route, StringComparer.Ordinal),
        ];
    }

    // A new endpoint has to be added here, which makes "who may call it" a deliberate choice.
    [Fact]
    public void Every_endpoint_is_listed_with_who_may_call_it()
    {
        Assert.Equal(
            [
                ("DELETE /api/me/enrollments/{courseId:int}", true),
                ("GET /api/auth/me", true),
                ("GET /api/me/eligible-courses", true),
                ("POST /api/auth/login", false),
                ("POST /api/auth/logout", false),
                ("POST /api/me/enrollments", true),
                ("PUT /api/me/enrollments/{courseId:int}", true),
            ],
            Routes()
        );
    }
}

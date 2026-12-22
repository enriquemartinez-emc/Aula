using System.Text.Json.Serialization;
using Scalar.AspNetCore;

namespace Aula.Api.Shared.Http;

/// <summary>How the API speaks HTTP: errors, JSON and its own documentation.</summary>
public static class HttpApiSetup
{
    public static WebApplicationBuilder AddHttpApi(this WebApplicationBuilder builder)
    {
        builder.Services.AddProblemDetails();
        builder.Services.ConfigureHttpJsonOptions(options =>
        {
            // Names only: a number would pass as an enum value that doesn't exist.
            options.SerializerOptions.Converters.Add(
                new JsonStringEnumConverter(namingPolicy: null, allowIntegerValues: false)
            );
            // Keeps the OpenAPI schema as plain integers (no "number or string" unions in the generated client).
            options.SerializerOptions.NumberHandling = JsonNumberHandling.Strict;
            // A body missing a property (or sending null) is a 400, not a NullReferenceException.
            options.SerializerOptions.RespectNullableAnnotations = true;
            options.SerializerOptions.RespectRequiredConstructorParameters = true;
        });

        // Development throws on a bad request body (and the handler turns it into a 500); production
        // returns 400. Same behavior everywhere.
        builder.Services.Configure<RouteHandlerOptions>(options =>
            options.ThrowOnBadRequest = false
        );

        builder.Services.AddOpenApi();

        return builder;
    }

    /// <summary>The OpenAPI document and its Scalar UI, in Development only.</summary>
    public static WebApplication MapApiDocs(this WebApplication app)
    {
        if (app.Environment.IsDevelopment())
        {
            app.MapOpenApi();
            app.MapScalarApiReference();
        }

        return app;
    }
}

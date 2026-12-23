namespace Aula.Api.Shared.Http;

/// <summary>Serves the built frontend from <c>wwwroot</c> in a published app. Under Aspire, Vite does it.</summary>
public static class FrontendHosting
{
    public static WebApplication MapFrontend(this WebApplication app)
    {
        app.UseFileServer();

        // The frontend routes on the client, so reloading one of its pages must still get index.html.
        // API paths are left out, so an unknown one is a 404 and a body that isn't JSON is a 415.
        app.MapFallbackToFile("{*path:nonfile:regex(^(?!api(/|$)).*$)}", "index.html");

        return app;
    }
}

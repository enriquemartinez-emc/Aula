namespace Aula.Api.Shared.Http;

/// <summary>Serves the built frontend from <c>wwwroot</c> in a published app. Under Aspire, Vite does it.</summary>
public static class FrontendHosting
{
    public static WebApplication MapFrontend(this WebApplication app)
    {
        app.UseFileServer();

        // The frontend routes on the client, so reloading one of its pages must still get index.html.
        // An unknown API path stays a 404 instead of getting that page.
        app.MapFallback("/api/{**path}", () => TypedResults.NotFound());
        app.MapFallbackToFile("index.html");

        return app;
    }
}

using System.Net;

namespace Aula.IntegrationTests.Http;

/// <summary>What a published app answers: the frontend's pages, and the API's own errors under /api.</summary>
public sealed class RoutingTests(AulaApp app)
{
    [Theory]
    [InlineData("/")]
    [InlineData("/login")]
    [InlineData("/admin/students/7")]
    [InlineData("/apiary")]
    public async Task The_frontends_pages_get_its_index(string path)
    {
        var ct = TestContext.Current.CancellationToken;
        using var client = app.CreateClient();

        var response = await client.GetAsync(path, ct);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(AulaApp.FrontendMarker, await response.Content.ReadAsStringAsync(ct));
    }

    [Theory]
    [InlineData("GET", "/api", HttpStatusCode.NotFound)]
    [InlineData("GET", "/api/does-not-exist", HttpStatusCode.NotFound)]
    [InlineData("DELETE", "/api/auth/login", HttpStatusCode.MethodNotAllowed)]
    [InlineData("POST", "/api/me/enrollments", HttpStatusCode.UnsupportedMediaType)]
    [InlineData("PUT", "/api/me/enrollments/1", HttpStatusCode.UnsupportedMediaType)]
    public async Task The_api_answers_for_its_own_paths(
        string method,
        string path,
        HttpStatusCode expected
    )
    {
        using var client = app.CreateClient();
        using var request = new HttpRequestMessage(new HttpMethod(method), path);
        request.Content = method is "POST" or "PUT" ? new StringContent("{}") : null;

        var response = await client.SendAsync(request, TestContext.Current.CancellationToken);

        Assert.Equal(expected, response.StatusCode);
    }
}

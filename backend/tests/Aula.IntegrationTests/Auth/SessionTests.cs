using System.Net;
using System.Net.Http.Json;
using Aula.Api.Features.Auth.GetCurrentUser;
using Aula.Api.Features.Auth.Login;
using Aula.Api.Shared.Auth;

namespace Aula.IntegrationTests.Auth;

public sealed class SessionTests(AulaApp app)
{
    [Theory]
    [InlineData("GET", "/api/auth/me")]
    [InlineData("GET", "/api/me/eligible-courses")]
    [InlineData("POST", "/api/me/enrollments")]
    [InlineData("PUT", "/api/me/enrollments/1")]
    [InlineData("DELETE", "/api/me/enrollments/1")]
    [InlineData("GET", "/api/admin/students")]
    [InlineData("GET", "/api/admin/students/1")]
    [InlineData("PUT", "/api/admin/students/1/grades/1")]
    [InlineData("PUT", "/api/admin/students/1/semester")]
    public async Task Protected_routes_reject_a_request_without_a_session(
        string method,
        string path
    )
    {
        using var client = app.CreateClient();
        using var request = new HttpRequestMessage(new HttpMethod(method), path);
        // Without a JSON body these two don't match their route, and get a 415 before any session check.
        request.Content = method is "POST" or "PUT" ? JsonContent.Create(new { }) : null;

        var response = await client.SendAsync(request, TestContext.Current.CancellationToken);

        await response.AssertRejectedAsync(HttpStatusCode.Unauthorized, nameof(NotAuthenticated));
    }

    [Fact]
    public async Task A_wrong_password_opens_no_session()
    {
        var ct = TestContext.Current.CancellationToken;
        var student = await app.SignInNewStudentAsync();
        using var client = app.CreateClient();

        var login = await client.PostAsJsonAsync(
            "/api/auth/login",
            new LoginRequest(student.Email, "not-the-password"),
            ct
        );

        await login.AssertRejectedAsync(
            HttpStatusCode.Unauthorized,
            nameof(LoginOutcome.InvalidCredentials)
        );
        var me = await client.GetAsync("/api/auth/me", ct);
        Assert.Equal(HttpStatusCode.Unauthorized, me.StatusCode);
    }

    [Fact]
    public async Task Each_session_belongs_to_the_student_who_signed_in()
    {
        var ct = TestContext.Current.CancellationToken;
        var first = await app.SignInNewStudentAsync();
        var second = await app.SignInNewStudentAsync();

        var firstMe = await first.Client.GetFromJsonAsync<GetCurrentUserResponse>(
            "/api/auth/me",
            Json.Options,
            ct
        );
        var secondMe = await second.Client.GetFromJsonAsync<GetCurrentUserResponse>(
            "/api/auth/me",
            Json.Options,
            ct
        );

        Assert.Equal(first.Id, firstMe?.Id);
        Assert.Equal(second.Id, secondMe?.Id);
    }
}

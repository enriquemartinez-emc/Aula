using System.Net;
using System.Net.Http.Json;
using Aula.Api.Features.Auth.GetCurrentUser;
using Aula.Api.Shared.Auth;

namespace Aula.IntegrationTests.Admin;

public sealed class RoleTests(AulaApp app)
{
    [Theory]
    [InlineData("GET", "/api/admin/students")]
    [InlineData("GET", "/api/admin/students/1")]
    [InlineData("PUT", "/api/admin/students/1/grades/1")]
    [InlineData("PUT", "/api/admin/students/1/semester")]
    public async Task A_student_cannot_use_admin_routes(string method, string path)
    {
        var student = await app.SignInNewStudentAsync();

        var response = await SendAsync(student.Client, method, path);

        await response.AssertRejectedAsync(HttpStatusCode.Forbidden, nameof(Forbidden));
    }

    // An admin's id may equal a student's, so these must never fall back to it.
    [Theory]
    [InlineData("GET", "/api/me/eligible-courses")]
    [InlineData("POST", "/api/me/enrollments")]
    [InlineData("PUT", "/api/me/enrollments/1")]
    [InlineData("DELETE", "/api/me/enrollments/1")]
    public async Task An_admin_cannot_use_student_routes(string method, string path)
    {
        var admin = await app.SignInNewAdminAsync();

        var response = await SendAsync(admin.Client, method, path);

        await response.AssertRejectedAsync(HttpStatusCode.Forbidden, nameof(Forbidden));
    }

    [Fact]
    public async Task The_current_user_carries_the_role()
    {
        var admin = await app.SignInNewAdminAsync();

        var me = await admin.Client.GetFromJsonAsync<GetCurrentUserResponse>(
            "/api/auth/me",
            Json.Options,
            TestContext.Current.CancellationToken
        );

        Assert.Equal((admin.Id, Role.Admin, null), (me?.Id, me?.Role, me?.CurrentSemester));
    }

    private static async Task<HttpResponseMessage> SendAsync(
        HttpClient client,
        string method,
        string path
    )
    {
        using var request = new HttpRequestMessage(new HttpMethod(method), path);
        request.Content = method is "POST" or "PUT" ? JsonContent.Create(new { }) : null;

        return await client.SendAsync(request, TestContext.Current.CancellationToken);
    }
}

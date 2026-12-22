using System.Net.Http.Json;
using Aula.Api.Features.Enrollment.ConfirmEnrollment;
using Aula.Api.Shared.Http;

namespace Aula.IntegrationTests;

public sealed record TestCourse(int Id, int SectionId);

/// <summary>A signed-in student and the client that holds their session.</summary>
public sealed record TestStudent(int Id, string Email, HttpClient Client)
{
    public Task<HttpResponseMessage> EnrollAsync(params TestCourse[] courses) =>
        Client.PostAsJsonAsync(
            "/api/me/enrollments",
            new ConfirmEnrollmentRequest([
                .. courses.Select(course => new SectionSelection(course.Id, course.SectionId)),
            ]),
            TestContext.Current.CancellationToken
        );

    public Task<HttpResponseMessage> DropAsync(TestCourse course) =>
        Client.DeleteAsync(
            $"/api/me/enrollments/{course.Id}",
            TestContext.Current.CancellationToken
        );
}

public static class RejectionAssertions
{
    public static async Task AssertRejectedAsync(
        this HttpResponseMessage response,
        System.Net.HttpStatusCode status,
        string code
    )
    {
        Assert.Equal(status, response.StatusCode);
        var rejection = await response.Content.ReadFromJsonAsync<RejectionResponse>(
            TestContext.Current.CancellationToken
        );
        Assert.Equal(code, rejection?.Code);
    }
}

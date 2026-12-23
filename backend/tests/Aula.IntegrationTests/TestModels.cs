using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using Aula.Api.Features.Admin.RecordGrade;
using Aula.Api.Features.Admin.SetSemester;
using Aula.Api.Features.Enrollment.ConfirmEnrollment;
using Aula.Api.Shared.Http;

namespace Aula.IntegrationTests;

public sealed record TestCourse(int Id, int SectionId, int? SecondSectionId);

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

    public Task<HttpResponseMessage> MoveToSecondSectionAsync(TestCourse course) =>
        Client.PutAsJsonAsync(
            $"/api/me/enrollments/{course.Id}",
            new { sectionId = course.SecondSectionId },
            TestContext.Current.CancellationToken
        );

    public Task<HttpResponseMessage> DropAsync(TestCourse course) =>
        Client.DeleteAsync(
            $"/api/me/enrollments/{course.Id}",
            TestContext.Current.CancellationToken
        );
}

public sealed record TestAdmin(int Id, HttpClient Client)
{
    public Task<HttpResponseMessage> GradeAsync(
        TestStudent student,
        TestCourse course,
        GradeResult result
    ) =>
        Client.PutAsJsonAsync(
            $"/api/admin/students/{student.Id}/grades/{course.Id}",
            new RecordGradeRequest(result),
            Json.Options,
            TestContext.Current.CancellationToken
        );

    public Task<HttpResponseMessage> SetSemesterAsync(TestStudent student, int semester) =>
        Client.PutAsJsonAsync(
            $"/api/admin/students/{student.Id}/semester",
            new SetSemesterRequest(semester),
            TestContext.Current.CancellationToken
        );
}

/// <summary>Reads and writes enums by name, as the API does.</summary>
public static class Json
{
    public static JsonSerializerOptions Options { get; } =
        new(JsonSerializerDefaults.Web) { Converters = { new JsonStringEnumConverter() } };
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

using System.Net;
using System.Net.Http.Json;
using Aula.Api.Features.Admin.GetStudent;
using Aula.Api.Features.Admin.GetStudents;

namespace Aula.IntegrationTests.Admin;

public sealed class StudentListTests(AulaApp app)
{
    [Fact]
    public async Task The_list_comes_one_page_at_a_time()
    {
        var name = UniqueName();
        await app.AddStudentsAsync(21, name);
        var admin = await app.SignInNewAdminAsync();

        var first = await ListAsync(admin, $"search={name}");
        var second = await ListAsync(admin, $"search={name}&page=2");

        Assert.Equal((21, 1, 20), (first.Total, first.Page, first.Students.Count));
        Assert.Equal((21, 2), (second.Total, second.Page));
        Assert.Equal($"{name} 21", Assert.Single(second.Students).Name);
    }

    [Fact]
    public async Task The_search_matches_name_or_email_in_any_case()
    {
        var student = await app.SignInNewStudentAsync();
        var name = UniqueName();
        await app.AddStudentsAsync(1, name);
        var admin = await app.SignInNewAdminAsync();

        var byName = await ListAsync(admin, $"search={name.ToUpperInvariant()}");
        var byEmail = await ListAsync(admin, $"search={student.Email.ToUpperInvariant()}");
        var wildcard = await ListAsync(admin, $"search={name}%25");

        Assert.Equal($"{name} 01", Assert.Single(byName.Students).Name);
        Assert.Equal(student.Id, Assert.Single(byEmail.Students).Id);
        Assert.Empty(wildcard.Students);
    }

    [Fact]
    public async Task The_list_can_keep_only_students_with_courses_to_grade()
    {
        var course = await app.AddCourseAsync();
        var student = await app.SignInNewStudentAsync();
        var admin = await app.SignInNewAdminAsync();

        var before = await ListAsync(admin, $"search={student.Email}&toGrade=true");
        (await student.EnrollAsync(course)).EnsureSuccessStatusCode();
        var after = await ListAsync(admin, $"search={student.Email}&toGrade=true");

        Assert.Equal(0, before.Total);
        Assert.Equal(1, Assert.Single(after.Students).CoursesToGrade);
    }

    [Fact]
    public async Task A_student_shows_the_courses_to_grade()
    {
        var course = await app.AddCourseAsync();
        var student = await app.SignInNewStudentAsync();
        var admin = await app.SignInNewAdminAsync();
        (await student.EnrollAsync(course)).EnsureSuccessStatusCode();

        var detail = await admin.Client.GetFromJsonAsync<GetStudentResponse>(
            $"/api/admin/students/{student.Id}",
            TestContext.Current.CancellationToken
        );

        Assert.Equal(student.Email, detail?.Email);
        Assert.Equal(course.Id, Assert.Single(detail?.Enrolled ?? []).CourseId);
    }

    [Fact]
    public async Task An_unknown_student_is_not_found()
    {
        var admin = await app.SignInNewAdminAsync();

        var response = await admin.Client.GetAsync(
            "/api/admin/students/999999",
            TestContext.Current.CancellationToken
        );

        await response.AssertRejectedAsync(HttpStatusCode.NotFound, nameof(StudentNotFound));
    }

    // Other tests add students to the same database, so each one searches for its own.
    private static string UniqueName() => $"List{Guid.NewGuid():N}"[..16];

    private static async Task<GetStudentsResponse> ListAsync(TestAdmin admin, string query)
    {
        var list = await admin.Client.GetFromJsonAsync<GetStudentsResponse>(
            $"/api/admin/students?{query}",
            TestContext.Current.CancellationToken
        );
        Assert.NotNull(list);

        return list;
    }
}

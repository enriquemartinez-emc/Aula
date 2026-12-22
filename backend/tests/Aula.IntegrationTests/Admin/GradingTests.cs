using System.Net;
using System.Net.Http.Json;
using Aula.Api.Features.Admin.GetStudents;
using Aula.Api.Features.Admin.RecordGrade;
using Aula.Api.Features.Admin.SetSemester;
using Aula.Api.Shared.Persistence;

namespace Aula.IntegrationTests.Admin;

public sealed class GradingTests(AulaApp app)
{
    [Fact]
    public async Task Passing_a_course_frees_its_seat_and_unlocks_the_next_one()
    {
        var basics = await app.AddCourseAsync(day: DayOfWeek.Monday);
        var advanced = await app.AddCourseAsync(day: DayOfWeek.Tuesday, requires: basics);
        var student = await app.SignInNewStudentAsync();
        var admin = await app.SignInNewAdminAsync();
        (await student.EnrollAsync(basics)).EnsureSuccessStatusCode();
        var tooSoon = await student.EnrollAsync(advanced);

        var graded = await admin.GradeAsync(student, basics, GradeResult.Passed);

        Assert.Equal(HttpStatusCode.UnprocessableEntity, tooSoon.StatusCode);
        Assert.Equal(HttpStatusCode.NoContent, graded.StatusCode);
        Assert.Equal(0, await app.SeatsTakenAsync(basics));
        var record = Assert.Single(await app.RecordsAsync(basics));
        Assert.Equal(CourseRecordStatus.Passed, record.Status);
        Assert.Null(record.SectionId);
        (await student.EnrollAsync(advanced)).EnsureSuccessStatusCode();
    }

    [Fact]
    public async Task A_failed_course_can_be_taken_again()
    {
        var course = await app.AddCourseAsync();
        var student = await app.SignInNewStudentAsync();
        var admin = await app.SignInNewAdminAsync();
        (await student.EnrollAsync(course)).EnsureSuccessStatusCode();

        (await admin.GradeAsync(student, course, GradeResult.Failed)).EnsureSuccessStatusCode();

        (await student.EnrollAsync(course)).EnsureSuccessStatusCode();
        Assert.Equal(1, await app.SeatsTakenAsync(course));
    }

    [Fact]
    public async Task A_grade_is_recorded_once()
    {
        var course = await app.AddCourseAsync();
        var student = await app.SignInNewStudentAsync();
        var admin = await app.SignInNewAdminAsync();
        (await student.EnrollAsync(course)).EnsureSuccessStatusCode();
        (await admin.GradeAsync(student, course, GradeResult.Passed)).EnsureSuccessStatusCode();

        var again = await admin.GradeAsync(student, course, GradeResult.Failed);

        await again.AssertRejectedAsync(
            HttpStatusCode.NotFound,
            nameof(GradingOutcome.NotEnrolled)
        );
        var record = Assert.Single(await app.RecordsAsync(course));
        Assert.Equal(CourseRecordStatus.Passed, record.Status);
    }

    [Fact]
    public async Task Grading_and_dropping_at_once_free_one_seat()
    {
        var course = await app.AddCourseAsync();
        var student = await app.SignInNewStudentAsync();
        var classmate = await app.SignInNewStudentAsync();
        var admin = await app.SignInNewAdminAsync();
        (await student.EnrollAsync(course)).EnsureSuccessStatusCode();
        (await classmate.EnrollAsync(course)).EnsureSuccessStatusCode();

        var responses = await Task.WhenAll(
            admin.GradeAsync(student, course, GradeResult.Passed),
            student.DropAsync(course)
        );

        Assert.Single(responses, r => r.StatusCode == HttpStatusCode.NoContent);
        Assert.Equal(1, await app.SeatsTakenAsync(course));
    }

    [Fact]
    public async Task A_grade_that_is_not_a_name_is_refused()
    {
        var course = await app.AddCourseAsync();
        var student = await app.SignInNewStudentAsync();
        var admin = await app.SignInNewAdminAsync();
        (await student.EnrollAsync(course)).EnsureSuccessStatusCode();

        var response = await admin.Client.PutAsJsonAsync(
            $"/api/admin/students/{student.Id}/grades/{course.Id}",
            new { result = 7 },
            TestContext.Current.CancellationToken
        );

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal(1, await app.SeatsTakenAsync(course));
    }

    [Fact]
    public async Task Moving_to_a_later_semester_opens_its_courses()
    {
        var course = await app.AddCourseAsync(semester: 2);
        var student = await app.SignInNewStudentAsync();
        var admin = await app.SignInNewAdminAsync();
        var tooSoon = await student.EnrollAsync(course);

        (await admin.SetSemesterAsync(student, 2)).EnsureSuccessStatusCode();
        var backwards = await admin.SetSemesterAsync(student, 1);

        Assert.Equal(HttpStatusCode.UnprocessableEntity, tooSoon.StatusCode);
        await backwards.AssertRejectedAsync(
            HttpStatusCode.UnprocessableEntity,
            nameof(SemesterOutcome.InvalidSemester)
        );
        (await student.EnrollAsync(course)).EnsureSuccessStatusCode();
    }

    [Fact]
    public async Task The_student_list_shows_what_can_be_graded()
    {
        var course = await app.AddCourseAsync();
        var student = await app.SignInNewStudentAsync();
        var admin = await app.SignInNewAdminAsync();
        (await student.EnrollAsync(course)).EnsureSuccessStatusCode();

        var list = await admin.Client.GetFromJsonAsync<GetStudentsResponse>(
            "/api/admin/students",
            TestContext.Current.CancellationToken
        );

        var listed = Assert.Single(list?.Students ?? [], s => s.Id == student.Id);
        Assert.Equal(course.Id, Assert.Single(listed.Enrolled).CourseId);
    }
}

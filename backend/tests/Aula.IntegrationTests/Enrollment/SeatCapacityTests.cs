using System.Net;
using Aula.Api.Features.Enrollment.ConfirmEnrollment;

namespace Aula.IntegrationTests.Enrollment;

public sealed class SeatCapacityTests(AulaApp app)
{
    [Fact]
    public async Task The_last_seat_goes_to_exactly_one_of_many_students()
    {
        var course = await app.AddCourseAsync(capacity: 1);
        var students = await Task.WhenAll(
            Enumerable.Range(0, 8).Select(_ => app.SignInNewStudentAsync())
        );

        var responses = await Task.WhenAll(students.Select(s => s.EnrollAsync(course)));

        Assert.Single(responses, r => r.StatusCode == HttpStatusCode.OK);
        foreach (var rejected in responses.Where(r => r.StatusCode != HttpStatusCode.OK))
        {
            await rejected.AssertRejectedAsync(HttpStatusCode.Conflict, nameof(CourseFull));
        }

        Assert.Equal(1, await app.SeatsTakenAsync(course));
        Assert.Single(await app.RecordsAsync(course));
    }

    [Fact]
    public async Task A_student_submitting_twice_at_once_takes_one_seat()
    {
        var course = await app.AddCourseAsync();
        var student = await app.SignInNewStudentAsync();

        var responses = await Task.WhenAll(
            Enumerable.Range(0, 4).Select(_ => student.EnrollAsync(course))
        );

        Assert.Single(responses, r => r.StatusCode == HttpStatusCode.OK);
        Assert.Equal(1, await app.SeatsTakenAsync(course));
        Assert.Single(await app.RecordsAsync(course));
    }

    [Fact]
    public async Task A_batch_with_one_full_course_enrolls_in_none()
    {
        var open = await app.AddCourseAsync(day: DayOfWeek.Monday);
        var full = await app.AddCourseAsync(capacity: 1, day: DayOfWeek.Tuesday);
        var first = await app.SignInNewStudentAsync();
        var second = await app.SignInNewStudentAsync();
        (await first.EnrollAsync(full)).EnsureSuccessStatusCode();

        var response = await second.EnrollAsync(open, full);

        await response.AssertRejectedAsync(HttpStatusCode.Conflict, nameof(CourseFull));
        Assert.Equal(0, await app.SeatsTakenAsync(open));
        Assert.Empty(await app.RecordsAsync(open));
    }
}

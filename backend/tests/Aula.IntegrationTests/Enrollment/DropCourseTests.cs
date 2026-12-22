using System.Net;
using Aula.Api.Features.Enrollment.DropCourse;
using Aula.Api.Shared.Persistence;

namespace Aula.IntegrationTests.Enrollment;

public sealed class DropCourseTests(AulaApp app)
{
    [Fact]
    public async Task Dropping_a_course_frees_its_seat()
    {
        var course = await app.AddCourseAsync(capacity: 1);
        var first = await app.SignInNewStudentAsync();
        var second = await app.SignInNewStudentAsync();
        (await first.EnrollAsync(course)).EnsureSuccessStatusCode();

        var dropped = await first.DropAsync(course);

        Assert.Equal(HttpStatusCode.NoContent, dropped.StatusCode);
        Assert.Equal(0, await app.SeatsTakenAsync(course));
        Assert.Empty(await app.RecordsAsync(course));
        (await second.EnrollAsync(course)).EnsureSuccessStatusCode();
    }

    [Fact]
    public async Task Dropping_a_retake_restores_the_failed_record()
    {
        var course = await app.AddCourseAsync();
        var student = await app.SignInNewStudentAsync();
        await app.AddFailedRecordAsync(student, course);
        (await student.EnrollAsync(course)).EnsureSuccessStatusCode();

        (await student.DropAsync(course)).EnsureSuccessStatusCode();

        var record = Assert.Single(await app.RecordsAsync(course));
        Assert.Equal(CourseRecordStatus.Failed, record.Status);
        Assert.Null(record.SectionId);
        Assert.False(record.FailedBefore);
    }

    [Fact]
    public async Task A_student_cannot_drop_another_students_course()
    {
        var course = await app.AddCourseAsync();
        var owner = await app.SignInNewStudentAsync();
        var other = await app.SignInNewStudentAsync();
        (await owner.EnrollAsync(course)).EnsureSuccessStatusCode();

        var response = await other.DropAsync(course);

        await response.AssertRejectedAsync(
            HttpStatusCode.NotFound,
            nameof(DropOutcome.NotEnrolled)
        );
        Assert.Equal(1, await app.SeatsTakenAsync(course));
        Assert.Equal(owner.Id, Assert.Single(await app.RecordsAsync(course)).StudentId);
    }
}

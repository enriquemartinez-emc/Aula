using System.Net;

namespace Aula.IntegrationTests.Enrollment;

/// <summary>
/// One student's requests run one at a time. Without that, two sent together can each pass the overlap
/// check before the other commits. Several students race at once, so a missing lock is very likely to show.
/// </summary>
public sealed class StudentLockTests(AulaApp app)
{
    private const int Students = 10;

    [Fact]
    public async Task Overlapping_courses_sent_at_once_enroll_only_one()
    {
        // Same day and time, so no student can have both.
        var first = await app.AddCourseAsync();
        var second = await app.AddCourseAsync();
        var students = await SignInAsync();

        var results = await Task.WhenAll(
            students.Select(student =>
                Task.WhenAll(student.EnrollAsync(first), student.EnrollAsync(second))
            )
        );

        Assert.All(results, responses =>
            Assert.Single(responses, r => r.StatusCode == HttpStatusCode.OK)
        );
        Assert.Equal(
            Students,
            await app.SeatsTakenAsync(first) + await app.SeatsTakenAsync(second)
        );
    }

    [Fact]
    public async Task Courses_moved_into_the_same_slot_at_once_move_only_one()
    {
        var first = await app.AddCourseAsync(day: DayOfWeek.Monday, secondDay: DayOfWeek.Friday);
        var second = await app.AddCourseAsync(day: DayOfWeek.Tuesday, secondDay: DayOfWeek.Friday);
        var students = await SignInAsync();
        foreach (var student in students)
        {
            (await student.EnrollAsync(first, second)).EnsureSuccessStatusCode();
        }

        var results = await Task.WhenAll(
            students.Select(student =>
                Task.WhenAll(
                    student.MoveToSecondSectionAsync(first),
                    student.MoveToSecondSectionAsync(second)
                )
            )
        );

        Assert.All(results, responses =>
            Assert.Single(responses, r => r.StatusCode == HttpStatusCode.NoContent)
        );
    }

    private Task<TestStudent[]> SignInAsync() =>
        Task.WhenAll(Enumerable.Range(0, Students).Select(_ => app.SignInNewStudentAsync()));
}

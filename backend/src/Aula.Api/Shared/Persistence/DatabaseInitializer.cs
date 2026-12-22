using Aula.Api.Shared.Auth;
using Microsoft.EntityFrameworkCore;

namespace Aula.Api.Shared.Persistence;

public static class DatabaseInitializer
{
    /// <summary>For development and demos: applies migrations and seeds the demo curriculum once.</summary>
    public static async Task InitializeDatabaseAsync(this WebApplication app)
    {
        await using var scope = app.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        await db.Database.MigrateAsync();

        if (await db.Students.AnyAsync())
        {
            return;
        }

        var courses = SeedData.Courses.ToDictionary(
            seed => seed.Code,
            seed => new Course
            {
                Code = seed.Code,
                Name = seed.Name,
                Credits = seed.Credits,
                Semester = seed.Semester,
                MaxCapacity = seed.MaxCapacity,
                EnrolledCount = seed.EnrolledCount,
                Sections =
                [
                    .. seed.Sections.Select(section => new CourseSection
                    {
                        Meetings =
                        [
                            .. section.Meetings.Select(m => new CourseMeeting
                            {
                                Day = m.Day,
                                StartTime = m.Start,
                                EndTime = m.End,
                            }),
                        ],
                    }),
                ],
            }
        );

        foreach (var seed in SeedData.Courses)
        {
            courses[seed.Code].Prerequisites =
            [
                .. seed.Prerequisites.Select(code => new CoursePrerequisite
                {
                    Prerequisite = courses[code],
                }),
            ];
        }

        var ana = SeedData.Ana;
        db.Students.Add(
            new Student
            {
                Name = ana.Name,
                Email = ana.Email,
                PasswordHash = Passwords.Hash(SeedData.DemoPassword),
                CurrentSemester = ana.CurrentSemester,
                Records =
                [
                    .. ana.PassedCodes.Select(code =>
                        Record(courses[code], CourseRecordStatus.Passed)
                    ),
                    .. ana.FailedCodes.Select(code =>
                        Record(courses[code], CourseRecordStatus.Failed)
                    ),
                    .. ana.EnrolledCodes.Select(code =>
                        Record(courses[code], CourseRecordStatus.Enrolled)
                    ),
                ],
            }
        );
        db.Courses.AddRange(courses.Values);

        await db.SaveChangesAsync();
    }

    // An enrolled record points at the course's first section (A); other records have none.
    private static CourseRecord Record(Course course, CourseRecordStatus status) =>
        new()
        {
            Course = course,
            Status = status,
            Section = status == CourseRecordStatus.Enrolled ? course.Sections[0] : null,
        };
}

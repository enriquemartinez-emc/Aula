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

        // On its own, so a database seeded before there were admins gets one too.
        if (!await db.Admins.AnyAsync())
        {
            db.Admins.Add(
                new Admin
                {
                    Name = SeedData.Admin.Name,
                    Email = SeedData.Admin.Email,
                    PasswordHash = Passwords.Hash(SeedData.DemoPassword),
                }
            );
            await db.SaveChangesAsync();
        }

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
                EnrolledCount = SeedData.SeatsTaken(seed),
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

        // One save each, so ids follow the seeding order.
        db.Courses.AddRange(courses.Values);
        // Hashed once: the demo accounts share a password, and hashing is deliberately slow.
        var passwordHash = Passwords.Hash(SeedData.DemoPassword);
        foreach (var seed in SeedData.Students)
        {
            db.Students.Add(
                new Student
                {
                    Name = seed.Name,
                    Email = seed.Email,
                    PasswordHash = passwordHash,
                    CurrentSemester = seed.CurrentSemester,
                    Records =
                    [
                        .. seed.PassedCodes.Select(code =>
                            Record(courses[code], CourseRecordStatus.Passed)
                        ),
                        .. seed.FailedCodes.Select(code =>
                            Record(courses[code], CourseRecordStatus.Failed)
                        ),
                        .. seed.EnrolledCodes.Select(code =>
                            Record(courses[code], CourseRecordStatus.Enrolled)
                        ),
                    ],
                }
            );
            await db.SaveChangesAsync();
        }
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

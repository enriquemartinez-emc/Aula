using System.Net.Http.Json;
using Aspire.Hosting;
using Aspire.Hosting.ApplicationModel;
using Aspire.Hosting.Testing;
using Aula.Api.Features.Auth.Login;
using Aula.Api.Shared.Auth;
using Aula.Api.Shared.Persistence;
using Aula.IntegrationTests;
using Microsoft.EntityFrameworkCore;

[assembly: AssemblyFixture(typeof(AulaApp))]

namespace Aula.IntegrationTests;

/// <summary>
/// The real AppHost (PostgreSQL and the API), started once for the whole run. Every test adds its own
/// students and courses, so tests never share data and nothing has to be reset between them.
/// </summary>
public sealed class AulaApp : IAsyncLifetime
{
    private DistributedApplication _app = null!;
    private DbContextOptions<AppDbContext> _database = null!;

    public async ValueTask InitializeAsync()
    {
        // Generous: a first run also pulls the PostgreSQL image.
        using var timeout = new CancellationTokenSource(TimeSpan.FromMinutes(5));
        var ct = timeout.Token;

        // Plain HTTP: over HTTPS the health check needs a trusted development certificate, which a CI
        // runner doesn't have.
        var builder = await DistributedApplicationTestingBuilder.CreateAsync<Projects.Aula_AppHost>(
            ["DOTNET_LAUNCH_PROFILE=http"],
            ct
        );

        // The tests call the API directly, so Vite (and Node) stay out.
        builder.Resources.Remove(builder.Resources.Single(r => r.Name == "webfrontend"));

        // Every test signs in from the same address, which the default limit would block.
        var api = (IResourceWithEnvironment)builder.Resources.Single(r => r.Name == "api");
        builder.CreateResourceBuilder(api).WithEnvironment("Auth__LoginAttemptsPerMinute", "1000");

        _app = await builder.BuildAsync(ct);
        await _app.StartAsync(ct);
        await _app.ResourceNotifications.WaitForResourceHealthyAsync("api", ct);

        var connectionString = await _app.GetConnectionStringAsync("aula", ct);
        _database = new DbContextOptionsBuilder<AppDbContext>().UseNpgsql(connectionString).Options;
    }

    public ValueTask DisposeAsync() => _app.DisposeAsync();

    /// <summary>A client with no session. Each one keeps its own cookies.</summary>
    public HttpClient CreateClient() => new() { BaseAddress = _app.GetEndpoint("api", "http") };

    public async Task<TestStudent> SignInNewStudentAsync()
    {
        var ct = TestContext.Current.CancellationToken;
        var student = new Student
        {
            Name = "Test Student",
            Email = $"{Guid.NewGuid():N}@aula.test",
            PasswordHash = Passwords.Hash(SeedData.DemoPassword),
            CurrentSemester = 1,
        };

        await using var db = new AppDbContext(_database);
        db.Students.Add(student);
        await db.SaveChangesAsync(ct);

        var client = CreateClient();
        var response = await client.PostAsJsonAsync(
            "/api/auth/login",
            new LoginRequest(student.Email, SeedData.DemoPassword),
            ct
        );
        response.EnsureSuccessStatusCode();

        return new TestStudent(student.Id, student.Email, client);
    }

    /// <summary>
    /// A first-semester course with one two-hour section, so any student can take it. Courses enrolled
    /// together need different days.
    /// </summary>
    public async Task<TestCourse> AddCourseAsync(
        int capacity = 30,
        DayOfWeek day = DayOfWeek.Monday
    )
    {
        var course = new Course
        {
            Code = $"T-{Guid.NewGuid():N}"[..12],
            Name = "Test Course",
            Credits = 3,
            Semester = 1,
            MaxCapacity = capacity,
            Sections =
            [
                new CourseSection
                {
                    Meetings =
                    [
                        new CourseMeeting
                        {
                            Day = day,
                            StartTime = new TimeOnly(8, 0),
                            EndTime = new TimeOnly(10, 0),
                        },
                    ],
                },
            ],
        };

        await using var db = new AppDbContext(_database);
        db.Courses.Add(course);
        await db.SaveChangesAsync(TestContext.Current.CancellationToken);

        return new TestCourse(course.Id, course.Sections[0].Id);
    }

    public async Task AddFailedRecordAsync(TestStudent student, TestCourse course)
    {
        await using var db = new AppDbContext(_database);
        db.CourseRecords.Add(
            new CourseRecord
            {
                StudentId = student.Id,
                CourseId = course.Id,
                Status = CourseRecordStatus.Failed,
            }
        );
        await db.SaveChangesAsync(TestContext.Current.CancellationToken);
    }

    public async Task<int> SeatsTakenAsync(TestCourse course)
    {
        await using var db = new AppDbContext(_database);
        return await db
            .Courses.Where(c => c.Id == course.Id)
            .Select(c => c.EnrolledCount)
            .SingleAsync(TestContext.Current.CancellationToken);
    }

    /// <summary>Every student's record for the course.</summary>
    public async Task<List<CourseRecord>> RecordsAsync(TestCourse course)
    {
        await using var db = new AppDbContext(_database);
        return await db
            .CourseRecords.AsNoTracking()
            .Where(record => record.CourseId == course.Id)
            .ToListAsync(TestContext.Current.CancellationToken);
    }
}

using System.Net.Http.Json;
using Aspire.Hosting;
using Aspire.Hosting.ApplicationModel;
using Aspire.Hosting.Testing;
using Aula.Api.Features.Auth.Login;
using Aula.Api.Shared.Auth;
using Aula.Api.Shared.Persistence;
using Aula.IntegrationTests;
using Microsoft.EntityFrameworkCore;
// The tests' own Admin namespace would otherwise hide the entity.
using AdminAccount = Aula.Api.Shared.Persistence.Admin;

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
    private DirectoryInfo _webRoot = null!;

    /// <summary>What the stand-in for the built frontend's index.html says.</summary>
    public const string FrontendMarker = "Aula frontend";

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
        // A stand-in for the built frontend, so the API serves pages as a published app does.
        _webRoot = Directory.CreateTempSubdirectory("aula-webroot-");
        await File.WriteAllTextAsync(
            Path.Combine(_webRoot.FullName, "index.html"),
            FrontendMarker,
            ct
        );

        builder
            .CreateResourceBuilder(api)
            .WithEnvironment("Auth__LoginAttemptsPerMinute", "1000")
            .WithEnvironment("ASPNETCORE_WEBROOT", _webRoot.FullName);

        _app = await builder.BuildAsync(ct);
        await _app.StartAsync(ct);
        await _app.ResourceNotifications.WaitForResourceHealthyAsync("api", ct);

        var connectionString = await _app.GetConnectionStringAsync("aula", ct);
        _database = new DbContextOptionsBuilder<AppDbContext>().UseNpgsql(connectionString).Options;
    }

    public async ValueTask DisposeAsync()
    {
        await _app.DisposeAsync();
        _webRoot.Delete(recursive: true);
    }

    /// <summary>A client with no session. Each one keeps its own cookies.</summary>
    public HttpClient CreateClient() => new() { BaseAddress = _app.GetEndpoint("api", "http") };

    public async Task<TestStudent> SignInNewStudentAsync()
    {
        var student = new Student
        {
            Name = "Test Student",
            Email = $"{Guid.NewGuid():N}@aula.test",
            PasswordHash = Passwords.Hash(SeedData.DemoPassword),
            CurrentSemester = 1,
        };

        await using var db = new AppDbContext(_database);
        db.Students.Add(student);
        await db.SaveChangesAsync(TestContext.Current.CancellationToken);

        return new TestStudent(student.Id, student.Email, await SignInAsync(student.Email));
    }

    /// <summary>Students who never sign in, for tests about the list.</summary>
    public async Task AddStudentsAsync(int count, string name)
    {
        var passwordHash = Passwords.Hash(SeedData.DemoPassword);

        await using var db = new AppDbContext(_database);
        db.Students.AddRange(
            Enumerable
                .Range(1, count)
                .Select(number => new Student
                {
                    Name = $"{name} {number:00}",
                    Email = $"{Guid.NewGuid():N}@aula.test",
                    PasswordHash = passwordHash,
                    CurrentSemester = 1,
                })
        );
        await db.SaveChangesAsync(TestContext.Current.CancellationToken);
    }

    public async Task<TestAdmin> SignInNewAdminAsync()
    {
        var admin = new AdminAccount
        {
            Name = "Test Admin",
            Email = $"{Guid.NewGuid():N}@aula.test",
            PasswordHash = Passwords.Hash(SeedData.DemoPassword),
        };

        await using var db = new AppDbContext(_database);
        db.Admins.Add(admin);
        await db.SaveChangesAsync(TestContext.Current.CancellationToken);

        return new TestAdmin(admin.Id, await SignInAsync(admin.Email));
    }

    private async Task<HttpClient> SignInAsync(string email)
    {
        var client = CreateClient();
        var response = await client.PostAsJsonAsync(
            "/api/auth/login",
            new LoginRequest(email, SeedData.DemoPassword),
            TestContext.Current.CancellationToken
        );
        response.EnsureSuccessStatusCode();

        return client;
    }

    /// <summary>
    /// A course with one two-hour section. By default any student can take it. Courses enrolled together
    /// need different days.
    /// </summary>
    public async Task<TestCourse> AddCourseAsync(
        int capacity = 30,
        DayOfWeek day = DayOfWeek.Monday,
        int semester = 1,
        TestCourse? requires = null,
        DayOfWeek? secondDay = null
    )
    {
        var course = new Course
        {
            Code = $"T-{Guid.NewGuid():N}"[..12],
            Name = "Test Course",
            Credits = 3,
            Semester = semester,
            MaxCapacity = capacity,
            Sections = [SectionOn(day)],
        };
        if (secondDay is { } other)
        {
            course.Sections.Add(SectionOn(other));
        }

        await using var db = new AppDbContext(_database);
        db.Courses.Add(course);
        if (requires is not null)
        {
            course.Prerequisites.Add(new CoursePrerequisite { PrerequisiteCourseId = requires.Id });
        }

        await db.SaveChangesAsync(TestContext.Current.CancellationToken);

        return new TestCourse(
            course.Id,
            course.Sections[0].Id,
            secondDay is null ? null : course.Sections[1].Id
        );
    }

    private static CourseSection SectionOn(DayOfWeek day) =>
        new()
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
        };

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

using Aula.Api.Features.GetEligibleCourses;
using Aula.Api.Shared.Domain;
using Aula.Api.Shared.Persistence;

namespace Aula.UnitTests.GetEligibleCourses;

internal static class EligibilityTestData
{
    /// <summary>The seeded catalog as domain inputs. Ids are 1-based in seed order.</summary>
    public static IReadOnlyList<CourseCandidate> SeededCatalog()
    {
        var idByCode = SeedData
            .Courses.Select((course, index) => (course.Code, Id: index + 1))
            .ToDictionary(x => x.Code, x => x.Id);

        return
        [
            .. SeedData.Courses.Select(seed => new CourseCandidate(
                idByCode[seed.Code],
                seed.Code,
                seed.Name,
                seed.Credits,
                seed.Semester,
                [.. seed.Prerequisites.Select(code => new PrerequisiteRef(idByCode[code], code))],
                [.. seed.Meetings.Select(m => Slot(m.Day, m.Start, m.End))]
            )),
        ];
    }

    public static StudentProfile Ana(IReadOnlyList<CourseCandidate> catalog)
    {
        var ana = SeedData.Ana;
        int IdOf(string code) => catalog.Single(c => c.Code == code).Id;

        return new StudentProfile(
            1,
            ana.Name,
            ana.CurrentSemester,
            [.. ana.PassedCodes.Select(code => new PassedCourse(IdOf(code)))],
            ana.EnrolledCodes.Select(IdOf).ToHashSet()
        );
    }

    public static CourseCandidate Course(int id, int semester, params int[] prerequisiteIds) =>
        new(
            id,
            $"C{id:000}",
            $"Course {id}",
            4,
            semester,
            [.. prerequisiteIds.Select(p => new PrerequisiteRef(p, $"C{p:000}"))],
            [Slot(DayOfWeek.Monday, new TimeOnly(8, 0), new TimeOnly(10, 0))]
        );

    public static StudentProfile Student(
        int currentSemester,
        int[]? passed = null,
        int[]? enrolled = null
    ) =>
        new(
            1,
            "Test Student",
            currentSemester,
            [.. (passed ?? []).Select(id => new PassedCourse(id))],
            (enrolled ?? []).ToHashSet()
        );

    public static TimeSlot Slot(DayOfWeek day, TimeOnly start, TimeOnly end) =>
        TimeSlot.TryCreate(day, start, end, out var slot)
            ? slot
            : throw new InvalidOperationException("Test slot must be valid.");
}

using Aula.Api.Shared.Domain;
using Aula.Api.Shared.Persistence;

namespace Aula.UnitTests.Shared;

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
                [
                    .. seed.Sections.Select(
                        (section, index) =>
                            new OfferedSection(
                                SectionId(idByCode[seed.Code], index),
                                [.. section.Meetings.Select(m => Slot(m.Day, m.Start, m.End))]
                            )
                    ),
                ]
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
            [
                .. ana.EnrolledCodes.Select(code => new EnrolledSection(
                    IdOf(code),
                    SectionId(IdOf(code))
                )),
            ]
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
            [
                new OfferedSection(
                    SectionId(id),
                    [Slot(DayOfWeek.Monday, new TimeOnly(8, 0), new TimeOnly(10, 0))]
                ),
            ]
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
            [.. (enrolled ?? []).Select(id => new EnrolledSection(id, SectionId(id)))]
        );

    /// <summary>Test section ids: the first section of course 4 is 41, the second 42.</summary>
    public static int SectionId(int courseId, int index = 0) => courseId * 10 + index + 1;

    public static TimeSlot Slot(DayOfWeek day, TimeOnly start, TimeOnly end) =>
        TimeSlot.TryCreate(day, start, end, out var slot)
            ? slot
            : throw new InvalidOperationException("Test slot must be valid.");
}

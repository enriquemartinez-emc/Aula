namespace Aula.Api.Shared.Persistence;

public sealed record SeedMeeting(DayOfWeek Day, TimeOnly Start, TimeOnly End);

public sealed record SeedCourse(
    string Code,
    string Name,
    int Credits,
    int Semester,
    IReadOnlyList<string> Prerequisites,
    IReadOnlyList<SeedMeeting> Meetings,
    int MaxCapacity = 30,
    int EnrolledCount = 0
);

public sealed record SeedStudent(
    string Name,
    int CurrentSemester,
    IReadOnlyList<string> PassedCodes,
    IReadOnlyList<string> FailedCodes,
    IReadOnlyList<string> EnrolledCodes
);

/// <summary>Pure static seed definition. Shared by the seeder and the unit tests (no DB involved).</summary>
public static class SeedData
{
    public static IReadOnlyList<SeedCourse> Courses { get; } =
    [
        new(
            "MAT101",
            "Calculus I",
            6,
            1,
            [],
            Weekly([DayOfWeek.Monday, DayOfWeek.Wednesday], 8, 10)
        ),
        new(
            "PRG101",
            "Programming I",
            6,
            1,
            [],
            Weekly([DayOfWeek.Tuesday, DayOfWeek.Thursday], 8, 10)
        ),
        new("ING101", "Academic English", 3, 1, [], Weekly([DayOfWeek.Friday], 8, 10)),
        new(
            "MAT102",
            "Calculus II",
            6,
            2,
            ["MAT101"],
            Weekly([DayOfWeek.Monday, DayOfWeek.Wednesday], 10, 12)
        ),
        new(
            "PRG102",
            "Programming II",
            6,
            2,
            ["PRG101"],
            Weekly([DayOfWeek.Tuesday, DayOfWeek.Thursday], 10, 12)
        ),
        new(
            "FIS101",
            "Physics I",
            5,
            2,
            ["MAT101"],
            Weekly([DayOfWeek.Monday, DayOfWeek.Wednesday], 14, 16),
            MaxCapacity: 30,
            EnrolledCount: 12
        ),
        new(
            "EST201",
            "Statistics",
            4,
            3,
            ["MAT102"],
            Weekly([DayOfWeek.Tuesday, DayOfWeek.Thursday], 14, 16),
            MaxCapacity: 30,
            EnrolledCount: 18
        ),
        new(
            "BDD201",
            "Databases",
            5,
            3,
            ["PRG102"],
            Weekly([DayOfWeek.Monday, DayOfWeek.Wednesday], 16, 18),
            MaxCapacity: 25,
            EnrolledCount: 10
        ),
        new(
            "ALG201",
            "Algorithms",
            6,
            3,
            ["PRG102", "MAT102"],
            [
                new(DayOfWeek.Tuesday, new TimeOnly(16, 0), new TimeOnly(18, 0)),
                new(DayOfWeek.Wednesday, new TimeOnly(17, 0), new TimeOnly(19, 0)),
            ],
            MaxCapacity: 20,
            EnrolledCount: 20
        ),
        new(
            "FIS201",
            "Physics II",
            5,
            3,
            ["FIS101"],
            [
                new(DayOfWeek.Friday, new TimeOnly(10, 0), new TimeOnly(12, 0)),
                new(DayOfWeek.Friday, new TimeOnly(14, 0), new TimeOnly(16, 0)),
            ]
        ),
        new("WEB301", "Web Development", 4, 4, ["PRG102"], Weekly([DayOfWeek.Thursday], 18, 20)),
        new(
            "SOF301",
            "Software Engineering",
            6,
            4,
            ["ALG201", "BDD201"],
            Weekly([DayOfWeek.Friday], 16, 18)
        ),
    ];

    /// <summary>The single demo student (Id 1 on a fresh database). Every eligibility rule applies to her history.</summary>
    public static SeedStudent Ana { get; } =
        new(
            Name: "Ana Rivera",
            CurrentSemester: 3,
            PassedCodes: ["MAT101", "PRG101", "ING101", "MAT102", "PRG102"],
            FailedCodes: ["FIS101"],
            EnrolledCodes: ["EST201"]
        );

    private static SeedMeeting[] Weekly(DayOfWeek[] days, int startHour, int endHour) =>
        [
            .. days.Select(d => new SeedMeeting(
                d,
                new TimeOnly(startHour, 0),
                new TimeOnly(endHour, 0)
            )),
        ];
}

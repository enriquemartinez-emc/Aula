namespace Aula.Api.Shared.Persistence;

public sealed record SeedMeeting(DayOfWeek Day, TimeOnly Start, TimeOnly End);

/// <summary>One weekly timeslot option of a course.</summary>
public sealed record SeedSection(IReadOnlyList<SeedMeeting> Meetings);

public sealed record SeedCourse(
    string Code,
    string Name,
    int Credits,
    int Semester,
    IReadOnlyList<string> Prerequisites,
    IReadOnlyList<SeedSection> Sections,
    int MaxCapacity = 30,
    int EnrolledCount = 0
);

public sealed record SeedStudent(
    string Name,
    string Email,
    int CurrentSemester,
    IReadOnlyList<string> PassedCodes,
    IReadOnlyList<string> FailedCodes,
    IReadOnlyList<string> EnrolledCodes
);

public sealed record SeedAdmin(string Name, string Email);

/// <summary>Pure static seed definition. Shared by the seeder and the unit tests (no DB involved).</summary>
public static class SeedData
{
    private const DayOfWeek Mon = DayOfWeek.Monday;
    private const DayOfWeek Tue = DayOfWeek.Tuesday;
    private const DayOfWeek Wed = DayOfWeek.Wednesday;
    private const DayOfWeek Thu = DayOfWeek.Thursday;
    private const DayOfWeek Fri = DayOfWeek.Friday;

    /// <summary>
    /// Every course is offered in two sections: A is the first, B the alternative. Capacities are per course;
    /// <c>EnrolledCount</c> includes Ana, Ben, Carla and students the demo doesn't model, but not the
    /// classmates (see <see cref="SeatsTaken"/>). ALG201 is deliberately full.
    /// </summary>
    public static IReadOnlyList<SeedCourse> Courses { get; } =
    [
        new(
            "MAT101",
            "Calculus I",
            6,
            1,
            [],
            Offered(Weekly([Mon, Wed], 8, 10), Weekly([Tue, Thu], 16, 18)),
            EnrolledCount: 1
        ),
        new(
            "PRG101",
            "Programming I",
            6,
            1,
            [],
            Offered(Weekly([Tue, Thu], 8, 10), Weekly([Mon, Wed], 12, 14)),
            EnrolledCount: 1
        ),
        new(
            "ING101",
            "Academic English",
            3,
            1,
            [],
            Offered(Weekly([Fri], 8, 10), Weekly([Thu], 16, 18)),
            EnrolledCount: 1
        ),
        new(
            "MAT102",
            "Calculus II",
            6,
            2,
            ["MAT101"],
            Offered(Weekly([Mon, Wed], 10, 12), Weekly([Tue, Thu], 12, 14)),
            EnrolledCount: 1
        ),
        new(
            "PRG102",
            "Programming II",
            6,
            2,
            ["PRG101"],
            Offered(Weekly([Tue, Thu], 10, 12), Weekly([Mon, Wed], 14, 16)),
            EnrolledCount: 1
        ),
        new(
            "FIS101",
            "Physics I",
            5,
            2,
            ["MAT101"],
            Offered(Weekly([Mon, Wed], 14, 16), Weekly([Tue, Thu], 12, 14)),
            MaxCapacity: 30,
            EnrolledCount: 12
        ),
        new(
            "EST201",
            "Statistics",
            4,
            3,
            ["MAT102"],
            Offered(Weekly([Tue, Thu], 14, 16), Weekly([Mon, Wed], 12, 14)),
            MaxCapacity: 30,
            EnrolledCount: 18
        ),
        new(
            "BDD201",
            "Databases",
            5,
            3,
            ["PRG102"],
            Offered(Weekly([Mon, Wed], 16, 18), Weekly([Tue, Thu], 10, 12)),
            MaxCapacity: 25,
            EnrolledCount: 10
        ),
        new(
            "ALG201",
            "Algorithms",
            6,
            3,
            ["PRG102", "MAT102"],
            Offered(
                [
                    new(Tue, new TimeOnly(16, 0), new TimeOnly(18, 0)),
                    new(Wed, new TimeOnly(17, 0), new TimeOnly(19, 0)),
                ],
                [
                    new(Mon, new TimeOnly(10, 0), new TimeOnly(12, 0)),
                    new(Fri, new TimeOnly(14, 0), new TimeOnly(16, 0)),
                ]
            ),
            MaxCapacity: 20,
            EnrolledCount: 20
        ),
        new(
            "FIS201",
            "Physics II",
            5,
            3,
            ["FIS101"],
            Offered(
                [
                    new(Fri, new TimeOnly(10, 0), new TimeOnly(12, 0)),
                    new(Fri, new TimeOnly(14, 0), new TimeOnly(16, 0)),
                ],
                [
                    new(Thu, new TimeOnly(8, 0), new TimeOnly(10, 0)),
                    new(Thu, new TimeOnly(14, 0), new TimeOnly(16, 0)),
                ]
            )
        ),
        new(
            "WEB301",
            "Web Development",
            4,
            4,
            ["PRG102"],
            Offered(Weekly([Thu], 18, 20), Weekly([Mon], 18, 20))
        ),
        new(
            "SOF301",
            "Software Engineering",
            6,
            4,
            ["ALG201", "BDD201"],
            Offered(Weekly([Fri], 16, 18), Weekly([Wed], 18, 20))
        ),
    ];

    /// <summary>Password of the seeded accounts. Demo data only: seeding runs in Development, or when Database:SeedDemoData is on.</summary>
    public const string DemoPassword = "aula-demo-2026";

    /// <summary>The single demo student (Id 1 on a fresh database). Every eligibility rule applies to her history.</summary>
    public static SeedStudent Ana { get; } =
        new(
            Name: "Ana Rivera",
            Email: "ana@aula.test",
            CurrentSemester: 3,
            PassedCodes: ["MAT101", "PRG101", "ING101", "MAT102", "PRG102"],
            FailedCodes: ["FIS101"],
            EnrolledCodes: ["EST201"]
        );

    public static SeedStudent Ben { get; } =
        new(
            Name: "Ben Okafor",
            Email: "ben@aula.test",
            CurrentSemester: 2,
            PassedCodes: ["MAT101", "PRG101", "ING101"],
            FailedCodes: [],
            EnrolledCodes: ["MAT102", "PRG102"]
        );

    public static SeedStudent Carla { get; } =
        new(
            Name: "Carla Mendez",
            Email: "carla@aula.test",
            CurrentSemester: 1,
            PassedCodes: [],
            FailedCodes: [],
            EnrolledCodes: ["MAT101", "PRG101", "ING101"]
        );

    // Declared before Classmates, which is built from it: static initializers run in order.
    private static readonly string[] ClassmateNames =
    [
        "Diego Alvarez",
        "Elena Brooks",
        "Farid Haddad",
        "Grace Okoye",
        "Hugo Lindqvist",
        "Ines Carvalho",
        "Jonas Weber",
        "Keiko Tanaka",
        "Liam Doyle",
        "Mariam Yusuf",
        "Nikolai Petrov",
        "Olivia Grant",
        "Pablo Serrano",
        "Quynh Tran",
        "Rafael Souza",
        "Sofia Ricci",
        "Tariq Aziz",
        "Uma Nair",
        "Victor Hale",
        "Wanjiru Kamau",
        "Ximena Torres",
        "Yusuf Demir",
        "Zofia Kowalska",
        "Aaron Blake",
        "Bianca Moreau",
        "Caleb Novak",
        "Dalia Mansour",
        "Emil Hansen",
        "Freya Sinclair",
        "Gael Dubois",
        "Hana Kim",
        "Ivan Horvat",
        "Julia Becker",
        "Kofi Mensah",
        "Lucia Ferrari",
        "Mateo Ibarra",
        "Nora Fischer",
    ];

    /// <summary>
    /// The rest of the school, enough for the admin's list to have pages. Spread over the four semesters,
    /// with a full load, a lighter one or nothing to grade. None takes ALG201, which stays full.
    /// </summary>
    public static IReadOnlyList<SeedStudent> Classmates { get; } =
    [.. ClassmateNames.Select(Classmate)];

    /// <summary>In seeding order, so Ana keeps Id 1.</summary>
    public static IReadOnlyList<SeedStudent> Students => [Ana, Ben, Carla, .. Classmates];

    /// <summary>Seats taken once everyone is seeded.</summary>
    public static int SeatsTaken(SeedCourse course) =>
        course.EnrolledCount
        + Classmates.Count(student => student.EnrolledCodes.Contains(course.Code));

    public static SeedAdmin Admin { get; } = new(Name: "Aula Admin", Email: "admin@aula.test");

    private static SeedStudent Classmate(string name, int index)
    {
        var semester = index % 4 + 1;
        string[] firstYear = ["MAT101", "PRG101", "ING101"];
        string[] secondYear = [.. firstYear, "MAT102", "PRG102"];

        (string[] Passed, string[] Full, string[] Light) history = semester switch
        {
            1 => ([], firstYear, ["MAT101", "PRG101"]),
            2 => (firstYear, ["MAT102", "PRG102", "FIS101"], ["MAT102", "PRG102"]),
            3 => (secondYear, ["EST201", "BDD201", "FIS101"], ["BDD201"]),
            _ => (
                [.. secondYear, "FIS101", "EST201", "BDD201", "ALG201"],
                ["SOF301", "WEB301"],
                ["WEB301"]
            ),
        };

        return new SeedStudent(
            name,
            Email: $"{name.Replace(' ', '.').ToLowerInvariant()}@aula.test",
            semester,
            history.Passed,
            FailedCodes: [],
            EnrolledCodes: (index / 4 % 3) switch
            {
                0 => history.Full,
                1 => history.Light,
                _ => [],
            }
        );
    }

    private static SeedSection[] Offered(
        IReadOnlyList<SeedMeeting> sectionA,
        IReadOnlyList<SeedMeeting> sectionB
    ) => [new(sectionA), new(sectionB)];

    private static SeedMeeting[] Weekly(DayOfWeek[] days, int startHour, int endHour) =>
        [
            .. days.Select(d => new SeedMeeting(
                d,
                new TimeOnly(startHour, 0),
                new TimeOnly(endHour, 0)
            )),
        ];
}

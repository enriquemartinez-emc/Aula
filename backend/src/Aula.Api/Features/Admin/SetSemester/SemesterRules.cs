namespace Aula.Api.Features.Admin.SetSemester;

// Functional Core: pure static functions and immutable records. No EF, HTTP or serialization concerns.

public abstract record SemesterOutcome
{
    private SemesterOutcome() { }

    /// <summary>The student can be moved to the semester.</summary>
    public sealed record Validated : SemesterOutcome
    {
        internal Validated(int studentId, int semester)
        {
            StudentId = studentId;
            Semester = semester;
        }

        public int StudentId { get; }

        public int Semester { get; }
    }

    public sealed record StudentNotFound(int StudentId) : SemesterOutcome;

    public sealed record InvalidSemester(int Semester, int Minimum, int Maximum) : SemesterOutcome;
}

public static class SemesterRules
{
    /// <summary>
    /// A student only moves forward, and no further than the last semester in the catalog. Asking for
    /// the semester they are already in is accepted and changes nothing.
    /// </summary>
    public static SemesterOutcome Validate(
        int studentId,
        int? currentSemester,
        int semester,
        int lastSemester
    )
    {
        if (currentSemester is not { } current)
        {
            return new SemesterOutcome.StudentNotFound(studentId);
        }

        var maximum = Math.Max(current, lastSemester);

        return semester >= current && semester <= maximum
            ? new SemesterOutcome.Validated(studentId, semester)
            : new SemesterOutcome.InvalidSemester(semester, current, maximum);
    }
}

namespace Aula.Api.Shared.Domain;

// Functional Core: pure static functions and immutable records. No EF, HTTP or serialization concerns.

public sealed record PrerequisiteRef(int CourseId, string Code);

/// <summary>One weekly timeslot option a course is offered in.</summary>
public sealed record OfferedSection(int Id, IReadOnlyList<TimeSlot> Meetings);

public sealed record CourseCandidate(
    int Id,
    string Code,
    string Name,
    int Credits,
    int Semester,
    IReadOnlyList<PrerequisiteRef> Prerequisites,
    IReadOnlyList<OfferedSection> Sections
);

/// <summary>A course the student has passed. Only built from a persisted <c>Passed</c> record.</summary>
public sealed record PassedCourse
{
    public int CourseId { get; }

    internal PassedCourse(int courseId) => CourseId = courseId;
}

/// <summary>A course the student is enrolled in, and the section they chose.</summary>
public sealed record EnrolledSection(int CourseId, int SectionId);

public sealed record StudentProfile(
    int Id,
    string Name,
    int CurrentSemester,
    IReadOnlyList<PassedCourse> Passed,
    IReadOnlyList<EnrolledSection> Enrolled
);

/// <summary>A course that satisfied every eligibility rule. Only <see cref="EligibilityRules"/> can build one.</summary>
public sealed record EligibleCourse
{
    public CourseCandidate Course { get; }

    internal EligibleCourse(CourseCandidate course) => Course = course;
}

public abstract record EligibilityOutcome
{
    private EligibilityOutcome() { }

    public sealed record Eligible(StudentProfile Student, IReadOnlyList<EligibleCourse> Courses)
        : EligibilityOutcome;

    public sealed record StudentNotFound(int StudentId) : EligibilityOutcome;
}

public static class EligibilityRules
{
    /// <summary>
    /// A course is eligible when it is not passed, not currently enrolled, every prerequisite is passed,
    /// and its semester is not beyond the student's current semester. Failed courses can be retaken.
    /// </summary>
    public static EligibilityOutcome Evaluate(
        int studentId,
        StudentProfile? student,
        IReadOnlyList<CourseCandidate> catalog
    )
    {
        if (student is null)
        {
            return new EligibilityOutcome.StudentNotFound(studentId);
        }

        var passedIds = student.Passed.Select(p => p.CourseId).ToHashSet();
        var enrolledIds = student.Enrolled.Select(e => e.CourseId).ToHashSet();

        var eligible = catalog
            .Where(course =>
                course.Semester <= student.CurrentSemester
                && !passedIds.Contains(course.Id)
                && !enrolledIds.Contains(course.Id)
                && course.Prerequisites.All(p => passedIds.Contains(p.CourseId))
            )
            .OrderBy(course => course.Semester)
            .ThenBy(course => course.Code, StringComparer.Ordinal)
            .Select(course => new EligibleCourse(
                course with
                {
                    Sections =
                    [
                        .. course
                            .Sections.OrderBy(section => section.Id)
                            .Select(section =>
                                section with
                                {
                                    Meetings =
                                    [
                                        .. section
                                            .Meetings.OrderBy(WeekdayOrder)
                                            .ThenBy(m => m.Start),
                                    ],
                                }
                            ),
                    ],
                }
            ))
            .ToList();

        return new EligibilityOutcome.Eligible(student, eligible);
    }

    // Monday-first week; DayOfWeek.Sunday is 0 in .NET.
    private static int WeekdayOrder(TimeSlot slot) => ((int)slot.Day + 6) % 7;
}

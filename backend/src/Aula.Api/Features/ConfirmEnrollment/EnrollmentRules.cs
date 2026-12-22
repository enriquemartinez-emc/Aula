using System.Diagnostics;
using Aula.Api.Shared.Domain;

namespace Aula.Api.Features.ConfirmEnrollment;

// Functional Core: pure static functions and immutable records. No EF, HTTP or serialization concerns.

/// <summary>A requested course with the section the student picked for it.</summary>
public sealed record ChosenSection(CourseCandidate Course, OfferedSection Section);

/// <summary>A request that passed every rule. Only <see cref="EnrollmentRules"/> can build one.</summary>
public sealed record ValidatedEnrollment
{
    public StudentProfile Student { get; }

    /// <summary>The choices to enroll in, ascending by course id (the order seats are taken in).</summary>
    public IReadOnlyList<ChosenSection> Choices { get; }

    internal ValidatedEnrollment(StudentProfile student, IReadOnlyList<ChosenSection> choices)
    {
        Student = student;
        Choices = choices;
    }
}

/// <summary>One shared range between a requested course and another course the student would attend.</summary>
public sealed record CourseOverlap(
    int CourseId,
    int OtherCourseId,
    DayOfWeek Day,
    TimeOnly Start,
    TimeOnly End
);

public abstract record EnrollmentOutcome
{
    private EnrollmentOutcome() { }

    public sealed record Validated(ValidatedEnrollment Enrollment) : EnrollmentOutcome;

    public sealed record StudentNotFound(int StudentId) : EnrollmentOutcome;

    public sealed record NoCoursesRequested : EnrollmentOutcome;

    public sealed record DuplicateCourse(IReadOnlyList<int> CourseIds) : EnrollmentOutcome;

    public sealed record CourseNotFound(IReadOnlyList<int> CourseIds) : EnrollmentOutcome;

    /// <summary>The section doesn't exist, or belongs to another course.</summary>
    public sealed record SectionNotFound(IReadOnlyList<SectionSelection> Selections)
        : EnrollmentOutcome;

    public sealed record NotEligible(IReadOnlyList<int> CourseIds) : EnrollmentOutcome;

    public sealed record ScheduleConflict(IReadOnlyList<CourseOverlap> Conflicts)
        : EnrollmentOutcome;
}

public static class EnrollmentRules
{
    private sealed record Booked(int CourseId, IReadOnlyList<TimeSlot> Meetings);

    /// <summary>
    /// Checks, in this order: the student exists, something was selected, no course is selected twice, every
    /// course exists, every section belongs to its course, every course is eligible (same rules as
    /// <see cref="EligibilityRules"/>), and no chosen section overlaps another, nor a section the student is
    /// already enrolled in. Seat capacity is not decided here: it is only known atomically inside the transaction.
    /// </summary>
    public static EnrollmentOutcome Validate(
        int studentId,
        StudentProfile? student,
        IReadOnlyList<SectionSelection> selections,
        IReadOnlyList<CourseCandidate> catalog
    )
    {
        if (student is null)
        {
            return new EnrollmentOutcome.StudentNotFound(studentId);
        }

        if (selections.Count == 0)
        {
            return new EnrollmentOutcome.NoCoursesRequested();
        }

        var repeatedIds = selections
            .GroupBy(selection => selection.CourseId)
            .Where(group => group.Count() > 1)
            .Select(group => group.Key)
            .Order()
            .ToList();
        if (repeatedIds.Count > 0)
        {
            return new EnrollmentOutcome.DuplicateCourse(repeatedIds);
        }

        var catalogById = catalog.ToDictionary(course => course.Id);

        var unknownIds = selections
            .Select(selection => selection.CourseId)
            .Where(id => !catalogById.ContainsKey(id))
            .Order()
            .ToList();
        if (unknownIds.Count > 0)
        {
            return new EnrollmentOutcome.CourseNotFound(unknownIds);
        }

        var unknownSections = selections
            .Where(selection =>
                catalogById[selection.CourseId]
                    .Sections.All(section => section.Id != selection.SectionId)
            )
            .ToList();
        if (unknownSections.Count > 0)
        {
            return new EnrollmentOutcome.SectionNotFound(unknownSections);
        }

        if (
            EligibilityRules.Evaluate(studentId, student, catalog)
            is not EligibilityOutcome.Eligible eligible
        )
        {
            throw new UnreachableException();
        }

        var eligibleIds = eligible.Courses.Select(course => course.Course.Id).ToHashSet();
        var ineligibleIds = selections
            .Select(selection => selection.CourseId)
            .Where(id => !eligibleIds.Contains(id))
            .Order()
            .ToList();
        if (ineligibleIds.Count > 0)
        {
            return new EnrollmentOutcome.NotEligible(ineligibleIds);
        }

        var choices = selections
            .OrderBy(selection => selection.CourseId)
            .Select(selection =>
            {
                var course = catalogById[selection.CourseId];
                return new ChosenSection(
                    course,
                    course.Sections.Single(s => s.Id == selection.SectionId)
                );
            })
            .ToList();

        var chosen = choices
            .Select(choice => new Booked(choice.Course.Id, choice.Section.Meetings))
            .ToList();
        var enrolled = student
            .Enrolled.Select(e =>
                catalogById
                    .GetValueOrDefault(e.CourseId)
                    ?.Sections.FirstOrDefault(s => s.Id == e.SectionId)
                    is { } section
                    ? new Booked(e.CourseId, section.Meetings)
                    : null
            )
            .OfType<Booked>()
            .ToList();

        // Each chosen section against the ones after it, and against everything already enrolled.
        var conflicts = chosen
            .SelectMany(
                (booked, index) =>
                    chosen
                        .Skip(index + 1)
                        .Concat(enrolled)
                        .SelectMany(other => Overlaps(booked, other))
            )
            .ToList();
        if (conflicts.Count > 0)
        {
            return new EnrollmentOutcome.ScheduleConflict(conflicts);
        }

        return new EnrollmentOutcome.Validated(new ValidatedEnrollment(student, choices));
    }

    private static IEnumerable<CourseOverlap> Overlaps(Booked booked, Booked other) =>
        from meeting in booked.Meetings
        from otherMeeting in other.Meetings
        let shared = meeting.Intersection(otherMeeting)
        where shared is not null
        select new CourseOverlap(
            booked.CourseId,
            other.CourseId,
            shared.Day,
            shared.Start,
            shared.End
        );
}

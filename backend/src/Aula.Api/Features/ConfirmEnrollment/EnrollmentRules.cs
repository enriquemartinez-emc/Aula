using System.Diagnostics;
using Aula.Api.Shared.Domain;

namespace Aula.Api.Features.ConfirmEnrollment;

// Functional Core: pure static functions and immutable records. No EF, HTTP or serialization concerns.

/// <summary>A request that passed every rule. Only <see cref="EnrollmentRules"/> can build one.</summary>
public sealed record ValidatedEnrollment
{
    public StudentProfile Student { get; }

    /// <summary>The courses to enroll in, ascending by id (the order seats are taken in).</summary>
    public IReadOnlyList<CourseCandidate> Courses { get; }

    internal ValidatedEnrollment(StudentProfile student, IReadOnlyList<CourseCandidate> courses)
    {
        Student = student;
        Courses = courses;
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

    public sealed record CourseNotFound(IReadOnlyList<int> CourseIds) : EnrollmentOutcome;

    public sealed record NotEligible(IReadOnlyList<int> CourseIds) : EnrollmentOutcome;

    public sealed record ScheduleConflict(IReadOnlyList<CourseOverlap> Conflicts)
        : EnrollmentOutcome;
}

public static class EnrollmentRules
{
    /// <summary>
    /// Checks, in this order: the student exists, something was requested, every course exists, every
    /// course is eligible (same rules as <see cref="EligibilityRules"/>), and no two courses overlap,
    /// neither with each other nor with the student's currently enrolled courses. Duplicate ids count once.
    /// Seat capacity is not decided here: it is only known atomically inside the transaction.
    /// </summary>
    public static EnrollmentOutcome Validate(
        int studentId,
        StudentProfile? student,
        IReadOnlyList<int> requestedCourseIds,
        IReadOnlyList<CourseCandidate> catalog
    )
    {
        if (student is null)
        {
            return new EnrollmentOutcome.StudentNotFound(studentId);
        }

        var requestedIds = requestedCourseIds.Distinct().Order().ToList();
        if (requestedIds.Count == 0)
        {
            return new EnrollmentOutcome.NoCoursesRequested();
        }

        var catalogById = catalog.ToDictionary(course => course.Id);

        var unknownIds = requestedIds.Where(id => !catalogById.ContainsKey(id)).ToList();
        if (unknownIds.Count > 0)
        {
            return new EnrollmentOutcome.CourseNotFound(unknownIds);
        }

        if (
            EligibilityRules.Evaluate(studentId, student, catalog)
            is not EligibilityOutcome.Eligible eligible
        )
        {
            throw new UnreachableException();
        }

        var eligibleIds = eligible.Courses.Select(course => course.Course.Id).ToHashSet();
        var ineligibleIds = requestedIds.Where(id => !eligibleIds.Contains(id)).ToList();
        if (ineligibleIds.Count > 0)
        {
            return new EnrollmentOutcome.NotEligible(ineligibleIds);
        }

        var requested = requestedIds.Select(id => catalogById[id]).ToList();
        var enrolled = catalog
            .Where(course => student.EnrolledCourseIds.Contains(course.Id))
            .ToList();

        // Each requested course against the ones after it, and against everything already enrolled.
        var conflicts = requested
            .SelectMany(
                (course, index) =>
                    requested
                        .Skip(index + 1)
                        .Concat(enrolled)
                        .SelectMany(other => Overlaps(course, other))
            )
            .ToList();
        if (conflicts.Count > 0)
        {
            return new EnrollmentOutcome.ScheduleConflict(conflicts);
        }

        return new EnrollmentOutcome.Validated(new ValidatedEnrollment(student, requested));
    }

    private static IEnumerable<CourseOverlap> Overlaps(
        CourseCandidate course,
        CourseCandidate other
    ) =>
        from meeting in course.Meetings
        from otherMeeting in other.Meetings
        let shared = meeting.Intersection(otherMeeting)
        where shared is not null
        select new CourseOverlap(course.Id, other.Id, shared.Day, shared.Start, shared.End);
}

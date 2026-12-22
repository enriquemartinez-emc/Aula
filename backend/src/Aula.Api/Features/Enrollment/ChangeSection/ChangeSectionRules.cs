using Aula.Api.Shared.Domain;

namespace Aula.Api.Features.Enrollment.ChangeSection;

// Functional Core: pure static functions and immutable records. No EF, HTTP or serialization concerns.

/// <summary>A course the student is enrolled in, with the meetings of their section.</summary>
public sealed record EnrolledSchedule(
    int CourseId,
    int SectionId,
    IReadOnlyList<TimeSlot> Meetings
);

public abstract record ChangeSectionOutcome
{
    private ChangeSectionOutcome() { }

    public sealed record Validated : ChangeSectionOutcome
    {
        internal Validated(int courseId, int sectionId)
        {
            CourseId = courseId;
            SectionId = sectionId;
        }

        public int CourseId { get; }

        public int SectionId { get; }
    }

    public sealed record NotEnrolled(int CourseId) : ChangeSectionOutcome;

    /// <summary>The section doesn't exist, or belongs to another course.</summary>
    public sealed record SectionNotFound(int CourseId, int SectionId) : ChangeSectionOutcome;

    public sealed record ScheduleConflict(IReadOnlyList<CourseOverlap> Conflicts)
        : ChangeSectionOutcome;
}

public static class ChangeSectionRules
{
    /// <summary>
    /// Checks, in this order: the student is enrolled in the course, the section belongs to it, and it
    /// doesn't overlap the student's other courses. Choosing the current section always succeeds. Seats
    /// are per course, so a full course can still move between sections.
    /// </summary>
    public static ChangeSectionOutcome Validate(
        int courseId,
        int sectionId,
        IReadOnlyList<OfferedSection> courseSections,
        IReadOnlyList<EnrolledSchedule> enrolled
    )
    {
        var current = enrolled.FirstOrDefault(e => e.CourseId == courseId);
        if (current is null)
        {
            return new ChangeSectionOutcome.NotEnrolled(courseId);
        }

        var section = courseSections.FirstOrDefault(s => s.Id == sectionId);
        if (section is null)
        {
            return new ChangeSectionOutcome.SectionNotFound(courseId, sectionId);
        }

        if (current.SectionId == sectionId)
        {
            return new ChangeSectionOutcome.Validated(courseId, sectionId);
        }

        var moved = new BookedCourse(courseId, section.Meetings);
        var conflicts = enrolled
            .Where(e => e.CourseId != courseId)
            .SelectMany(e =>
                ScheduleRules.Overlaps(moved, new BookedCourse(e.CourseId, e.Meetings))
            )
            .ToList();

        return conflicts.Count > 0
            ? new ChangeSectionOutcome.ScheduleConflict(conflicts)
            : new ChangeSectionOutcome.Validated(courseId, sectionId);
    }
}

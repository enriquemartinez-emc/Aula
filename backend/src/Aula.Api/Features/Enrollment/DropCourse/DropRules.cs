namespace Aula.Api.Features.Enrollment.DropCourse;

// Functional Core: pure static functions and immutable records. No EF, HTTP or serialization concerns.

/// <summary>The student's enrollment in a course, as persisted.</summary>
public sealed record CurrentEnrollment(int CourseId, bool FailedBefore);

public abstract record DropOutcome
{
    private DropOutcome() { }

    /// <summary>The enrollment can be dropped.</summary>
    public sealed record Validated : DropOutcome
    {
        internal Validated(int courseId, bool restoresFailedRecord)
        {
            CourseId = courseId;
            RestoresFailedRecord = restoresFailedRecord;
        }

        public int CourseId { get; }

        /// <summary>The course was a retake, so the record goes back to failed instead of being removed.</summary>
        public bool RestoresFailedRecord { get; }
    }

    public sealed record NotEnrolled(int CourseId) : DropOutcome;
}

public static class DropRules
{
    public static DropOutcome Validate(int courseId, CurrentEnrollment? enrollment) =>
        enrollment is null
            ? new DropOutcome.NotEnrolled(courseId)
            : new DropOutcome.Validated(courseId, enrollment.FailedBefore);
}

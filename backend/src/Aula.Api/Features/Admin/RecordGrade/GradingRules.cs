namespace Aula.Api.Features.Admin.RecordGrade;

// Functional Core: pure static functions and immutable records. No EF, HTTP or serialization concerns.

public enum GradeResult
{
    Passed,
    Failed,
}

/// <summary>The student being graded, and whether they are enrolled in the course.</summary>
public sealed record GradingSubject(int StudentId, bool IsEnrolled);

public abstract record GradingOutcome
{
    private GradingOutcome() { }

    /// <summary>The grade can be recorded.</summary>
    public sealed record Validated : GradingOutcome
    {
        internal Validated(int studentId, int courseId, GradeResult result)
        {
            StudentId = studentId;
            CourseId = courseId;
            Result = result;
        }

        public int StudentId { get; }

        public int CourseId { get; }

        public GradeResult Result { get; }
    }

    public sealed record StudentNotFound(int StudentId) : GradingOutcome;

    /// <summary>Only a current enrollment can be graded, so a grade is recorded once.</summary>
    public sealed record NotEnrolled(int CourseId) : GradingOutcome;
}

public static class GradingRules
{
    public static GradingOutcome Validate(
        int studentId,
        int courseId,
        GradingSubject? student,
        GradeResult result
    ) =>
        student switch
        {
            null => new GradingOutcome.StudentNotFound(studentId),
            { IsEnrolled: false } => new GradingOutcome.NotEnrolled(courseId),
            _ => new GradingOutcome.Validated(student.StudentId, courseId, result),
        };
}

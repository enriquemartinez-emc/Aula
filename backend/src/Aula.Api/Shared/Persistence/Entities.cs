namespace Aula.Api.Shared.Persistence;

public enum CourseRecordStatus
{
    Passed,
    Failed,
    Enrolled,
}

public sealed class Student
{
    public int Id { get; set; }
    public required string Name { get; set; }

    /// <summary>Sign-in name, stored lower-case.</summary>
    public required string Email { get; set; }
    public required string PasswordHash { get; set; }
    public int CurrentSemester { get; set; }
    public List<CourseRecord> Records { get; set; } = [];
}

/// <summary>Staff account that records grades. Separate from students, so no student field is meaningless.</summary>
public sealed class Admin
{
    public int Id { get; set; }
    public required string Name { get; set; }

    /// <summary>Sign-in name, stored lower-case.</summary>
    public required string Email { get; set; }
    public required string PasswordHash { get; set; }
}

public sealed class Course
{
    public int Id { get; set; }
    public required string Code { get; set; }
    public required string Name { get; set; }
    public int Credits { get; set; }
    public int Semester { get; set; }
    public int MaxCapacity { get; set; }

    /// <summary>Students enrolled, including ones the demo doesn't model. Only changed by the atomic seat update.</summary>
    public int EnrolledCount { get; set; }
    public List<CoursePrerequisite> Prerequisites { get; set; } = [];
    public List<CourseSection> Sections { get; set; } = [];
}

/// <summary>One of the weekly timeslot options a course is offered in. Seats stay on the course.</summary>
public sealed class CourseSection
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public List<CourseMeeting> Meetings { get; set; } = [];
}

public sealed class CourseMeeting
{
    public int Id { get; set; }
    public int SectionId { get; set; }
    public DayOfWeek Day { get; set; }
    public TimeOnly StartTime { get; set; }
    public TimeOnly EndTime { get; set; }
}

public sealed class CoursePrerequisite
{
    public int CourseId { get; set; }
    public int PrerequisiteCourseId { get; set; }
    public Course Course { get; set; } = null!;
    public Course Prerequisite { get; set; } = null!;
}

public sealed class CourseRecord
{
    public int StudentId { get; set; }
    public int CourseId { get; set; }
    public CourseRecordStatus Status { get; set; }

    /// <summary>The section the student is in. Set while <c>Enrolled</c>, null otherwise.</summary>
    public int? SectionId { get; set; }
    public CourseSection? Section { get; set; }

    /// <summary>Set while retaking a failed course, so that dropping it restores the failure.</summary>
    public bool FailedBefore { get; set; }

    public Course Course { get; set; } = null!;
}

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
    public int CurrentSemester { get; set; }
    public List<CourseRecord> Records { get; set; } = [];
}

public sealed class Course
{
    public int Id { get; set; }
    public required string Code { get; set; }
    public required string Name { get; set; }
    public int Credits { get; set; }
    public int Semester { get; set; }
    public List<CoursePrerequisite> Prerequisites { get; set; } = [];
    public List<CourseMeeting> Meetings { get; set; } = [];
}

public sealed class CourseMeeting
{
    public int Id { get; set; }
    public int CourseId { get; set; }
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
    public Course Course { get; set; } = null!;
}

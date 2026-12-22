namespace Aula.Api.Shared.Domain;

/// <summary>A course's weekly meetings as the student would attend them.</summary>
public sealed record BookedCourse(int CourseId, IReadOnlyList<TimeSlot> Meetings);

/// <summary>One shared range between a course and another course the student would attend.</summary>
public sealed record CourseOverlap(
    int CourseId,
    int OtherCourseId,
    DayOfWeek Day,
    TimeOnly Start,
    TimeOnly End
);

public static class ScheduleRules
{
    /// <summary>Every shared range between two courses. Back-to-back meetings don't overlap.</summary>
    public static IEnumerable<CourseOverlap> Overlaps(BookedCourse booked, BookedCourse other) =>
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

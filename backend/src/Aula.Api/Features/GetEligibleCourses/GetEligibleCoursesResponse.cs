namespace Aula.Api.Features.GetEligibleCourses;

public sealed record GetEligibleCoursesResponse(
    StudentSummary Student,
    IReadOnlyList<EligibleCourseSummary> Courses
);

public sealed record StudentSummary(int Id, string Name, int CurrentSemester);

public sealed record EligibleCourseSummary(
    int Id,
    string Code,
    string Name,
    int Credits,
    int Semester,
    IReadOnlyList<string> Prerequisites,
    IReadOnlyList<MeetingSummary> Meetings
);

public sealed record MeetingSummary(DayOfWeek Day, TimeOnly Start, TimeOnly End);

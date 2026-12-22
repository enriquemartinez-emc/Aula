namespace Aula.Api.Features.Enrollment.GetEligibleCourses;

public sealed record GetEligibleCoursesResponse(
    StudentSummary Student,
    IReadOnlyList<EligibleCourseSummary> Courses,
    IReadOnlyList<EnrolledSectionSummary> Enrolled
);

public sealed record StudentSummary(int Id, string Name, int CurrentSemester);

public sealed record EligibleCourseSummary(
    int Id,
    string Code,
    string Name,
    int Credits,
    int Semester,
    IReadOnlyList<string> Prerequisites,
    int SeatsLeft,
    IReadOnlyList<SectionSummary> Sections
);

/// <summary>One weekly timeslot option of a course.</summary>
public sealed record SectionSummary(int Id, IReadOnlyList<MeetingSummary> Meetings);

/// <summary>A course the student is already enrolled in, with the section they are in.</summary>
public sealed record EnrolledSectionSummary(
    int CourseId,
    string Code,
    string Name,
    int SectionId,
    IReadOnlyList<MeetingSummary> Meetings,
    IReadOnlyList<SectionSummary> Sections
);

public sealed record MeetingSummary(DayOfWeek Day, TimeOnly Start, TimeOnly End);

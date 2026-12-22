namespace Aula.Api.Features.Enrollment.ConfirmEnrollment;

public sealed record ConfirmEnrollmentResponse(IReadOnlyList<EnrolledCourseSummary> Enrolled);

public sealed record EnrolledCourseSummary(int CourseId, string Code, int SectionId);

/// <summary>
/// Rejection payload for a course with no free seat. Unlike the other rejections it is not decided by the
/// Functional Core: only the atomic update inside the transaction knows.
/// </summary>
public sealed record CourseFull(IReadOnlyList<int> CourseIds);

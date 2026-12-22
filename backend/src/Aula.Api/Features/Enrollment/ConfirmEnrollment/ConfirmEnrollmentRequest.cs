namespace Aula.Api.Features.Enrollment.ConfirmEnrollment;

/// <summary>The section the student picked for a course.</summary>
public sealed record SectionSelection(int CourseId, int SectionId);

public sealed record ConfirmEnrollmentRequest(IReadOnlyList<SectionSelection> Selections);

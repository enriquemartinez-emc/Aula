namespace Aula.Api.Features.ConfirmEnrollment;

public sealed record ConfirmEnrollmentRequest(IReadOnlyList<int> CourseIds);

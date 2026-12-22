using Aula.Api.Features.Enrollment.ChangeSection;
using Aula.Api.Features.Enrollment.ConfirmEnrollment;
using Aula.Api.Features.Enrollment.DropCourse;
using Aula.Api.Features.Enrollment.GetEligibleCourses;
using Aula.Api.Shared.Auth;

namespace Aula.Api.Features.Enrollment;

/// <summary>The signed-in student's courses and timetable. Everything here requires a student.</summary>
public static class EnrollmentEndpoints
{
    public static IEndpointRouteBuilder MapEnrollment(this IEndpointRouteBuilder api)
    {
        var me = api.MapGroup("/me").RequireStudent();
        me.MapGetEligibleCourses();
        me.MapConfirmEnrollment();
        me.MapChangeSection();
        me.MapDropCourse();

        return api;
    }
}

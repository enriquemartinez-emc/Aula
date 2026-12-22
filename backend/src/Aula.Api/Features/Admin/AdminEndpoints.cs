using Aula.Api.Features.Admin.GetStudent;
using Aula.Api.Features.Admin.GetStudents;
using Aula.Api.Features.Admin.RecordGrade;
using Aula.Api.Features.Admin.SetSemester;
using Aula.Api.Shared.Auth;

namespace Aula.Api.Features.Admin;

/// <summary>What the school records about its students. Everything here requires an admin.</summary>
public static class AdminEndpoints
{
    public static IEndpointRouteBuilder MapAdmin(this IEndpointRouteBuilder api)
    {
        var admin = api.MapGroup("/admin").RequireAdmin();
        admin.MapGetStudents();
        admin.MapGetStudent();
        admin.MapRecordGrade();
        admin.MapSetSemester();

        return api;
    }
}

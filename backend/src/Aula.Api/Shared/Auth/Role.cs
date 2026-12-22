namespace Aula.Api.Shared.Auth;

/// <summary>What the signed-in account is. It decides which routes it may call.</summary>
public enum Role
{
    Student,
    Admin,
}

using Aula.Api.Shared.Auth;

namespace Aula.Api.Features.Auth.Login;

public sealed record StudentCredential(int StudentId, string PasswordHash);

public abstract record LoginOutcome
{
    private LoginOutcome() { }

    public sealed record Authenticated : LoginOutcome
    {
        internal Authenticated(int studentId) => StudentId = studentId;

        public int StudentId { get; }
    }

    public sealed record InvalidCredentials : LoginOutcome;
}

public static class CredentialRules
{
    /// <summary>Longer input is refused before hashing, which is deliberately expensive.</summary>
    public const int MaxPasswordLength = 128;

    // Verified when there is no account, so an unknown email takes as long as a wrong password.
    private static readonly string DecoyHash = Passwords.Hash("no account has this password");

    public static string NormalizeEmail(string email) => email.Trim().ToLowerInvariant();

    public static LoginOutcome Verify(StudentCredential? credential, string password)
    {
        if (password.Length is 0 or > MaxPasswordLength)
        {
            return new LoginOutcome.InvalidCredentials();
        }

        var matches = Passwords.Matches(credential?.PasswordHash ?? DecoyHash, password);

        return credential is not null && matches
            ? new LoginOutcome.Authenticated(credential.StudentId)
            : new LoginOutcome.InvalidCredentials();
    }
}

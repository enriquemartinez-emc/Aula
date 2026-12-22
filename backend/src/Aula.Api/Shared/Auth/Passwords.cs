using Microsoft.AspNetCore.Identity;

namespace Aula.Api.Shared.Auth;

/// <summary>The framework's salted, slow password hashing, shared by login and the seeder.</summary>
public static class Passwords
{
    private static readonly PasswordHasher<object> Hasher = new();
    private static readonly object HashOwner = new();

    public static string Hash(string password) => Hasher.HashPassword(HashOwner, password);

    public static bool Matches(string hash, string password) =>
        Hasher.VerifyHashedPassword(HashOwner, hash, password) != PasswordVerificationResult.Failed;
}

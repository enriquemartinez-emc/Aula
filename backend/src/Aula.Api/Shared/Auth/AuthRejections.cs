namespace Aula.Api.Shared.Auth;

/// <summary>A protected request arrived without a valid session.</summary>
public sealed record NotAuthenticated;

/// <summary>The sign-in rate limit was hit.</summary>
public sealed record TooManyAttempts;

namespace Aula.Api.Shared.Auth;

/// <summary>A protected request arrived without a valid session.</summary>
public sealed record NotAuthenticated;

/// <summary>The session's role may not call this route.</summary>
public sealed record Forbidden;

/// <summary>The sign-in rate limit was hit.</summary>
public sealed record TooManyAttempts;

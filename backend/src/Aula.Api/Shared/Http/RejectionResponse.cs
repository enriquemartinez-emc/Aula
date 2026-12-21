namespace Aula.Api.Shared.Http;

/// <summary>
/// Body of every rejected request. <paramref name="Code"/> is <c>nameof(OutcomeVariant)</c>;
/// <paramref name="Details"/> is the typed rejection record. User-facing copy lives in the frontend.
/// </summary>
public sealed record RejectionResponse(string Code, object? Details = null);

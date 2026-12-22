namespace Aula.Api.Features.Admin.GetStudents;

// Functional Core: pure static functions and immutable records. No EF, HTTP or serialization concerns.

/// <summary>Which page of which students to list. Only <see cref="StudentListRules"/> can build one.</summary>
public sealed record StudentListQuery
{
    public const int PageSize = 20;

    internal StudentListQuery(string? search, int page, bool onlyToGrade)
    {
        Search = search;
        Page = page;
        OnlyToGrade = onlyToGrade;
    }

    /// <summary>Lower-case text to find in a name or email; null lists everyone.</summary>
    public string? Search { get; }

    public int Page { get; }

    /// <summary>Only students with a course waiting for a grade.</summary>
    public bool OnlyToGrade { get; }

    public int Skip => (Page - 1) * PageSize;
}

public static class StudentListRules
{
    private const int MaxSearchLength = 254;

    // Far past any real list, and small enough that the skipped count can't overflow.
    private const int MaxPage = 100_000;

    /// <summary>A list is only read, so input out of range is brought into range rather than rejected.</summary>
    public static StudentListQuery Normalize(string? search, int? page, bool? onlyToGrade)
    {
        var term = search?.Trim().ToLowerInvariant();
        if (term?.Length > MaxSearchLength)
        {
            term = term[..MaxSearchLength];
        }

        return new StudentListQuery(
            string.IsNullOrEmpty(term) ? null : term,
            Math.Clamp(page ?? 1, 1, MaxPage),
            onlyToGrade ?? false
        );
    }
}

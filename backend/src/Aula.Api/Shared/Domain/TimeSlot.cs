using System.Diagnostics.CodeAnalysis;

namespace Aula.Api.Shared.Domain;

/// <summary>A weekly recurring block on one day. Always satisfies <c>Start &lt; End</c>.</summary>
public sealed record TimeSlot
{
    public DayOfWeek Day { get; }
    public TimeOnly Start { get; }
    public TimeOnly End { get; }

    private TimeSlot(DayOfWeek day, TimeOnly start, TimeOnly end)
    {
        Day = day;
        Start = start;
        End = end;
    }

    public static bool TryCreate(
        DayOfWeek day,
        TimeOnly start,
        TimeOnly end,
        [NotNullWhen(true)] out TimeSlot? slot
    )
    {
        if (start >= end)
        {
            slot = null;
            return false;
        }

        slot = new TimeSlot(day, start, end);
        return true;
    }

    /// <summary>For values read back from the database, where an invalid slot is a bug, not an input.</summary>
    public static TimeSlot FromPersisted(DayOfWeek day, TimeOnly start, TimeOnly end) =>
        TryCreate(day, start, end, out var slot)
            ? slot
            : throw new InvalidOperationException(
                $"Invalid persisted meeting: {day} {start}-{end}."
            );

    /// <summary>Same day and strictly overlapping ranges. Back-to-back slots do not overlap.</summary>
    public bool Overlaps(TimeSlot other) =>
        Day == other.Day && Start < other.End && other.Start < End;

    /// <summary>The shared range of two overlapping slots, or null when they don't overlap.</summary>
    public TimeSlot? Intersection(TimeSlot other) =>
        Overlaps(other)
            ? new TimeSlot(
                Day,
                Start > other.Start ? Start : other.Start,
                End < other.End ? End : other.End
            )
            : null;
}

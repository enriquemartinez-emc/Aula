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
}

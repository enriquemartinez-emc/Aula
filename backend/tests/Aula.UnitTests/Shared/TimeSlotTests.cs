using Aula.Api.Shared.Domain;

namespace Aula.UnitTests.Shared;

public class TimeSlotTests
{
    [Fact]
    public void Start_before_end_creates_a_slot()
    {
        var created = TimeSlot.TryCreate(
            DayOfWeek.Tuesday,
            new TimeOnly(8, 0),
            new TimeOnly(10, 0),
            out var slot
        );

        Assert.True(created);
        Assert.NotNull(slot);
        Assert.Equal(DayOfWeek.Tuesday, slot.Day);
        Assert.Equal(new TimeOnly(8, 0), slot.Start);
        Assert.Equal(new TimeOnly(10, 0), slot.End);
    }

    [Fact]
    public void Start_equal_to_end_is_rejected()
    {
        var created = TimeSlot.TryCreate(
            DayOfWeek.Monday,
            new TimeOnly(8, 0),
            new TimeOnly(8, 0),
            out var slot
        );

        Assert.False(created);
        Assert.Null(slot);
    }

    [Fact]
    public void Start_after_end_is_rejected()
    {
        var created = TimeSlot.TryCreate(
            DayOfWeek.Monday,
            new TimeOnly(10, 0),
            new TimeOnly(8, 0),
            out var slot
        );

        Assert.False(created);
        Assert.Null(slot);
    }

    private static TimeSlot Slot(DayOfWeek day, int startHour, int endHour)
    {
        Assert.True(
            TimeSlot.TryCreate(
                day,
                new TimeOnly(startHour, 0),
                new TimeOnly(endHour, 0),
                out var slot
            )
        );
        return slot;
    }

    [Theory]
    [InlineData(10, 12, 11, 13, true)] // partial overlap
    [InlineData(10, 12, 10, 12, true)] // identical
    [InlineData(10, 14, 11, 12, true)] // contained
    [InlineData(10, 12, 12, 14, false)] // back-to-back
    [InlineData(12, 14, 10, 12, false)] // back-to-back, reversed
    [InlineData(10, 12, 13, 14, false)] // apart
    public void Overlaps_is_strict_and_symmetric(
        int aStart,
        int aEnd,
        int bStart,
        int bEnd,
        bool expected
    )
    {
        var a = Slot(DayOfWeek.Monday, aStart, aEnd);
        var b = Slot(DayOfWeek.Monday, bStart, bEnd);

        Assert.Equal(expected, a.Overlaps(b));
        Assert.Equal(expected, b.Overlaps(a));
    }

    [Fact]
    public void Slots_on_different_days_never_overlap()
    {
        Assert.False(Slot(DayOfWeek.Monday, 10, 12).Overlaps(Slot(DayOfWeek.Tuesday, 10, 12)));
    }

    [Fact]
    public void Intersection_is_the_shared_range()
    {
        var shared = Slot(DayOfWeek.Wednesday, 16, 18)
            .Intersection(Slot(DayOfWeek.Wednesday, 17, 19));

        Assert.NotNull(shared);
        Assert.Equal(new TimeOnly(17, 0), shared.Start);
        Assert.Equal(new TimeOnly(18, 0), shared.End);
    }

    [Fact]
    public void Intersection_of_back_to_back_slots_is_null()
    {
        Assert.Null(Slot(DayOfWeek.Monday, 14, 16).Intersection(Slot(DayOfWeek.Monday, 16, 18)));
    }
}

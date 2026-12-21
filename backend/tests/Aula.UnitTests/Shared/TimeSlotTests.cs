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
}

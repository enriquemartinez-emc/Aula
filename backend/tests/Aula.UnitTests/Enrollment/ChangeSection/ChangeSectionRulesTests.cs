using Aula.Api.Features.Enrollment.ChangeSection;
using Aula.Api.Shared.Domain;

namespace Aula.UnitTests.Enrollment.ChangeSection;

public sealed class ChangeSectionRulesTests
{
    private static TimeSlot Slot(DayOfWeek day, int start, int end) =>
        TimeSlot.FromPersisted(day, new TimeOnly(start, 0), new TimeOnly(end, 0));

    // Course 1: section 11 Monday 14-16, section 12 Tuesday 12-14.
    private static readonly OfferedSection[] Sections =
    [
        new(11, [Slot(DayOfWeek.Monday, 14, 16)]),
        new(12, [Slot(DayOfWeek.Tuesday, 12, 14)]),
    ];

    private static readonly EnrolledSchedule Mine = new(1, 11, Sections[0].Meetings);

    private static ChangeSectionOutcome Move(int sectionId, params EnrolledSchedule[] enrolled) =>
        ChangeSectionRules.Validate(1, sectionId, Sections, enrolled);

    [Fact]
    public void Moving_to_a_free_section_is_allowed()
    {
        var change = Assert.IsType<ChangeSectionOutcome.Validated>(Move(12, Mine));

        Assert.Equal(1, change.CourseId);
        Assert.Equal(12, change.SectionId);
    }

    [Fact]
    public void A_course_the_student_is_not_enrolled_in_cannot_move()
    {
        Assert.Equal(new ChangeSectionOutcome.NotEnrolled(1), Move(12));
    }

    [Fact]
    public void A_section_of_another_course_is_not_found()
    {
        Assert.Equal(new ChangeSectionOutcome.SectionNotFound(1, 99), Move(99, Mine));
    }

    [Fact]
    public void Moving_onto_another_course_is_a_conflict()
    {
        var other = new EnrolledSchedule(2, 21, [Slot(DayOfWeek.Tuesday, 13, 15)]);

        var rejection = Assert.IsType<ChangeSectionOutcome.ScheduleConflict>(Move(12, Mine, other));

        Assert.Equal(
            [new CourseOverlap(1, 2, DayOfWeek.Tuesday, new TimeOnly(13, 0), new TimeOnly(14, 0))],
            rejection.Conflicts
        );
    }

    [Fact]
    public void Back_to_back_meetings_do_not_conflict()
    {
        var other = new EnrolledSchedule(2, 21, [Slot(DayOfWeek.Tuesday, 14, 16)]);

        Assert.IsType<ChangeSectionOutcome.Validated>(Move(12, Mine, other));
    }

    [Fact]
    public void The_current_section_is_not_in_its_own_way()
    {
        Assert.IsType<ChangeSectionOutcome.Validated>(Move(11, Mine));
    }
}

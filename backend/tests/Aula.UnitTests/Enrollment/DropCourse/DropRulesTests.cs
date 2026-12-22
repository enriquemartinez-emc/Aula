using Aula.Api.Features.Enrollment.DropCourse;

namespace Aula.UnitTests.Enrollment.DropCourse;

public sealed class DropRulesTests
{
    [Fact]
    public void A_course_the_student_is_not_enrolled_in_cannot_be_dropped()
    {
        var outcome = DropRules.Validate(3, null);

        Assert.Equal(new DropOutcome.NotEnrolled(3), outcome);
    }

    [Fact]
    public void An_enrolled_course_is_removed()
    {
        var outcome = DropRules.Validate(3, new CurrentEnrollment(3, FailedBefore: false));

        var drop = Assert.IsType<DropOutcome.Validated>(outcome);
        Assert.Equal(3, drop.CourseId);
        Assert.False(drop.RestoresFailedRecord);
    }

    [Fact]
    public void A_dropped_retake_goes_back_to_failed()
    {
        var outcome = DropRules.Validate(3, new CurrentEnrollment(3, FailedBefore: true));

        var drop = Assert.IsType<DropOutcome.Validated>(outcome);
        Assert.True(drop.RestoresFailedRecord);
    }
}

using Aula.Api.Features.Admin.RecordGrade;

namespace Aula.UnitTests.Admin.RecordGrade;

public sealed class GradingRulesTests
{
    [Theory]
    [InlineData(GradeResult.Passed)]
    [InlineData(GradeResult.Failed)]
    public void An_enrolled_course_can_be_graded(GradeResult result)
    {
        var outcome = GradingRules.Validate(1, 3, new GradingSubject(1, IsEnrolled: true), result);

        var grade = Assert.IsType<GradingOutcome.Validated>(outcome);
        Assert.Equal((1, 3, result), (grade.StudentId, grade.CourseId, grade.Result));
    }

    [Fact]
    public void A_course_the_student_is_not_enrolled_in_cannot_be_graded()
    {
        var outcome = GradingRules.Validate(
            1,
            3,
            new GradingSubject(1, IsEnrolled: false),
            GradeResult.Passed
        );

        Assert.Equal(new GradingOutcome.NotEnrolled(3), outcome);
    }

    [Fact]
    public void An_unknown_student_cannot_be_graded()
    {
        var outcome = GradingRules.Validate(9, 3, null, GradeResult.Passed);

        Assert.Equal(new GradingOutcome.StudentNotFound(9), outcome);
    }
}

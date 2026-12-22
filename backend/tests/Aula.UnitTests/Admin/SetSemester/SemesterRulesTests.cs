using Aula.Api.Features.Admin.SetSemester;

namespace Aula.UnitTests.Admin.SetSemester;

public sealed class SemesterRulesTests
{
    [Theory]
    [InlineData(3)]
    [InlineData(4)]
    public void A_student_stays_or_moves_forward(int semester)
    {
        var outcome = SemesterRules.Validate(1, 3, semester, 4);

        var change = Assert.IsType<SemesterOutcome.Validated>(outcome);
        Assert.Equal(semester, change.Semester);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(2)]
    [InlineData(5)]
    public void Going_back_or_past_the_last_semester_is_rejected(int semester)
    {
        var outcome = SemesterRules.Validate(1, 3, semester, 4);

        Assert.Equal(new SemesterOutcome.InvalidSemester(semester, 3, 4), outcome);
    }

    [Fact]
    public void An_unknown_student_cannot_be_moved()
    {
        var outcome = SemesterRules.Validate(9, null, 2, 4);

        Assert.Equal(new SemesterOutcome.StudentNotFound(9), outcome);
    }
}

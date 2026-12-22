using Aula.Api.Features.Admin.GetStudents;

namespace Aula.UnitTests.Admin.GetStudents;

public sealed class StudentListRulesTests
{
    [Fact]
    public void Nothing_asked_lists_everyone_from_the_first_page()
    {
        var query = StudentListRules.Normalize(null, null, null);

        Assert.Equal(
            (null, 1, false, 0),
            (query.Search, query.Page, query.OnlyToGrade, query.Skip)
        );
    }

    [Theory]
    [InlineData("  Ana RIVERA ", "ana rivera")]
    [InlineData("   ", null)]
    public void The_search_is_trimmed_and_lower_cased(string search, string? expected)
    {
        Assert.Equal(expected, StudentListRules.Normalize(search, 1, false).Search);
    }

    [Theory]
    [InlineData(-3, 1)]
    [InlineData(0, 1)]
    [InlineData(3, 3)]
    [InlineData(int.MaxValue, 100_000)]
    public void A_page_out_of_range_is_brought_into_range(int page, int expected)
    {
        var query = StudentListRules.Normalize(null, page, false);

        Assert.Equal(expected, query.Page);
        Assert.True(query.Skip >= 0);
    }

    [Fact]
    public void Each_page_skips_the_ones_before()
    {
        Assert.Equal(40, StudentListRules.Normalize(null, 3, false).Skip);
    }
}

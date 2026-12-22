using Aula.Api.Shared.Domain;
using static Aula.UnitTests.Shared.EligibilityTestData;

namespace Aula.UnitTests.Shared;

public class EligibilityRulesTests
{
    private static IReadOnlyList<int> EligibleIds(
        StudentProfile student,
        IReadOnlyList<CourseCandidate> catalog
    )
    {
        var outcome = EligibilityRules.Evaluate(student.Id, student, catalog);
        var eligible = Assert.IsType<EligibilityOutcome.Eligible>(outcome);
        return [.. eligible.Courses.Select(c => c.Course.Id)];
    }

    [Fact]
    public void Unknown_student_is_rejected_with_the_requested_id()
    {
        var outcome = EligibilityRules.Evaluate(42, null, [Course(1, 1)]);

        var rejection = Assert.IsType<EligibilityOutcome.StudentNotFound>(outcome);
        Assert.Equal(42, rejection.StudentId);
    }

    [Fact]
    public void Course_without_prerequisites_in_current_semester_is_eligible()
    {
        Assert.Equal([1], EligibleIds(Student(currentSemester: 1), [Course(1, 1)]));
    }

    [Fact]
    public void Passed_course_is_excluded()
    {
        var student = Student(2, passed: [1]);

        Assert.Empty(EligibleIds(student, [Course(1, 1)]));
    }

    [Fact]
    public void Enrolled_course_is_excluded()
    {
        var student = Student(2, enrolled: [1]);

        Assert.Empty(EligibleIds(student, [Course(1, 1)]));
    }

    [Fact]
    public void Course_with_unpassed_prerequisite_is_excluded()
    {
        var catalog = new[] { Course(1, 1), Course(2, 2, 1) };

        Assert.Equal([1], EligibleIds(Student(2), catalog));
    }

    [Fact]
    public void Course_unlocks_once_its_prerequisite_is_passed()
    {
        var catalog = new[] { Course(1, 1), Course(2, 2, 1) };

        Assert.Equal([2], EligibleIds(Student(2, passed: [1]), catalog));
    }

    [Fact]
    public void Every_prerequisite_must_be_passed_not_just_one()
    {
        var catalog = new[] { Course(1, 1), Course(2, 1), Course(3, 2, 1, 2) };

        Assert.Equal([2], EligibleIds(Student(2, passed: [1]), catalog));
        Assert.Equal([3], EligibleIds(Student(2, passed: [1, 2]), catalog));
    }

    [Fact]
    public void Enrolling_in_a_prerequisite_does_not_unlock_its_dependents()
    {
        var catalog = new[] { Course(1, 1), Course(2, 2, 1) };

        Assert.Empty(EligibleIds(Student(2, enrolled: [1]), catalog));
    }

    [Fact]
    public void Course_in_the_current_semester_is_included_and_next_semester_is_excluded()
    {
        var catalog = new[] { Course(1, 2), Course(2, 3) };

        Assert.Equal([1], EligibleIds(Student(currentSemester: 2), catalog));
    }

    [Fact]
    public void Course_from_an_earlier_semester_is_included()
    {
        var catalog = new[] { Course(1, 1) };

        Assert.Equal([1], EligibleIds(Student(currentSemester: 4), catalog));
    }

    [Fact]
    public void Semester_gating_applies_even_when_prerequisites_are_met()
    {
        var catalog = new[] { Course(1, 1), Course(2, 4, 1) };

        Assert.Equal([], EligibleIds(Student(3, passed: [1]), catalog));
    }

    [Fact]
    public void Everything_passed_leaves_nothing_eligible()
    {
        var catalog = new[] { Course(1, 1), Course(2, 2, 1) };

        Assert.Empty(EligibleIds(Student(2, passed: [1, 2]), catalog));
    }

    [Fact]
    public void Eligible_courses_are_ordered_by_semester_then_code()
    {
        var catalog = new[] { Course(3, 2), Course(2, 1), Course(1, 2) };

        Assert.Equal([2, 1, 3], EligibleIds(Student(2), catalog));
    }

    [Fact]
    public void Seeded_student_Ana_gets_exactly_the_three_expected_courses()
    {
        var catalog = SeededCatalog();
        var ana = Ana(catalog);

        var outcome = EligibilityRules.Evaluate(ana.Id, ana, catalog);

        var eligible = Assert.IsType<EligibilityOutcome.Eligible>(outcome);
        Assert.Equal(["FIS101", "ALG201", "BDD201"], eligible.Courses.Select(c => c.Course.Code));
    }

    [Fact]
    public void Failed_prerequisite_blocks_dependents_while_the_failed_course_can_be_retaken()
    {
        var catalog = SeededCatalog();
        var codes = EligibleIds(Ana(catalog), catalog)
            .Select(id => catalog.Single(c => c.Id == id).Code)
            .ToList();

        Assert.Contains("FIS101", codes);
        Assert.DoesNotContain("FIS201", codes);
    }

    [Fact]
    public void Seeded_courses_carry_their_weekly_meetings()
    {
        var catalog = SeededCatalog();
        var ana = Ana(catalog);

        var outcome = Assert.IsType<EligibilityOutcome.Eligible>(
            EligibilityRules.Evaluate(ana.Id, ana, catalog)
        );

        var algorithms = outcome.Courses.Single(c => c.Course.Code == "ALG201").Course;
        Assert.Collection(
            algorithms.Sections[0].Meetings,
            tuesday =>
            {
                Assert.Equal(DayOfWeek.Tuesday, tuesday.Day);
                Assert.Equal(new TimeOnly(16, 0), tuesday.Start);
                Assert.Equal(new TimeOnly(18, 0), tuesday.End);
            },
            wednesday =>
            {
                Assert.Equal(DayOfWeek.Wednesday, wednesday.Day);
                Assert.Equal(new TimeOnly(17, 0), wednesday.Start);
                Assert.Equal(new TimeOnly(19, 0), wednesday.End);
            }
        );
    }

    [Fact]
    public void Meetings_are_returned_in_week_order_regardless_of_input_order()
    {
        var course = Course(1, 1) with
        {
            Sections =
            [
                new OfferedSection(
                    SectionId(1),
                    [
                        Slot(DayOfWeek.Sunday, new TimeOnly(9, 0), new TimeOnly(10, 0)),
                        Slot(DayOfWeek.Wednesday, new TimeOnly(17, 0), new TimeOnly(19, 0)),
                        Slot(DayOfWeek.Monday, new TimeOnly(14, 0), new TimeOnly(16, 0)),
                        Slot(DayOfWeek.Monday, new TimeOnly(8, 0), new TimeOnly(10, 0)),
                    ]
                ),
            ],
        };

        var outcome = Assert.IsType<EligibilityOutcome.Eligible>(
            EligibilityRules.Evaluate(1, Student(1), [course])
        );

        Assert.Equal(
            [
                (DayOfWeek.Monday, new TimeOnly(8, 0)),
                (DayOfWeek.Monday, new TimeOnly(14, 0)),
                (DayOfWeek.Wednesday, new TimeOnly(17, 0)),
                (DayOfWeek.Sunday, new TimeOnly(9, 0)),
            ],
            outcome.Courses.Single().Course.Sections.Single().Meetings.Select(m => (m.Day, m.Start))
        );
    }

    [Fact]
    public void Every_seeded_course_is_offered_in_two_sections_in_seed_order()
    {
        var catalog = SeededCatalog();
        var ana = Ana(catalog);

        var outcome = Assert.IsType<EligibilityOutcome.Eligible>(
            EligibilityRules.Evaluate(ana.Id, ana, catalog)
        );

        Assert.All(outcome.Courses, c => Assert.Equal(2, c.Course.Sections.Count));
        Assert.All(outcome.Courses, c =>
            Assert.True(c.Course.Sections[0].Id < c.Course.Sections[1].Id)
        );
    }

    [Fact]
    public void A_student_enrolled_in_a_section_is_enrolled_in_the_course()
    {
        var student = Student(2) with { Enrolled = [new EnrolledSection(1, SectionId(1, 1))] };

        Assert.Empty(EligibleIds(student, [Course(1, 1)]));
    }
}

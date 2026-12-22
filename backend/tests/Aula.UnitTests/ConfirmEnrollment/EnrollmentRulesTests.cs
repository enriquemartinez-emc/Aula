using Aula.Api.Features.ConfirmEnrollment;
using Aula.Api.Shared.Domain;
using static Aula.UnitTests.Shared.EligibilityTestData;

namespace Aula.UnitTests.ConfirmEnrollment;

public class EnrollmentRulesTests
{
    private static CourseCandidate OnDay(
        CourseCandidate course,
        DayOfWeek day,
        int start,
        int end
    ) => course with { Meetings = [Slot(day, new TimeOnly(start, 0), new TimeOnly(end, 0))] };

    private static EnrollmentOutcome Validate(
        StudentProfile? student,
        int[] requested,
        params CourseCandidate[] catalog
    ) => EnrollmentRules.Validate(1, student, requested, catalog);

    private static T Rejected<T>(EnrollmentOutcome outcome)
        where T : EnrollmentOutcome => Assert.IsType<T>(outcome);

    [Fact]
    public void Unknown_student_is_rejected_even_with_an_empty_request()
    {
        var outcome = EnrollmentRules.Validate(42, null, [], [Course(1, 1)]);

        Assert.Equal(42, Rejected<EnrollmentOutcome.StudentNotFound>(outcome).StudentId);
    }

    [Fact]
    public void Empty_request_is_rejected()
    {
        Rejected<EnrollmentOutcome.NoCoursesRequested>(Validate(Student(1), [], Course(1, 1)));
    }

    [Fact]
    public void Unknown_course_ids_are_reported()
    {
        var outcome = Validate(Student(1), [1, 7, 9], Course(1, 1));

        Assert.Equal([7, 9], Rejected<EnrollmentOutcome.CourseNotFound>(outcome).CourseIds);
    }

    [Fact]
    public void Course_that_passes_every_rule_is_validated()
    {
        var outcome = Validate(Student(1), [1], Course(1, 1));

        var validated = Rejected<EnrollmentOutcome.Validated>(outcome).Enrollment;
        Assert.Equal([1], validated.Courses.Select(c => c.Id));
    }

    [Fact]
    public void Courses_are_ordered_by_id_and_duplicates_count_once()
    {
        var outcome = Validate(
            Student(1),
            [3, 1, 3, 2],
            OnDay(Course(1, 1), DayOfWeek.Monday, 8, 10),
            OnDay(Course(2, 1), DayOfWeek.Tuesday, 8, 10),
            OnDay(Course(3, 1), DayOfWeek.Wednesday, 8, 10)
        );

        var validated = Rejected<EnrollmentOutcome.Validated>(outcome).Enrollment;
        Assert.Equal([1, 2, 3], validated.Courses.Select(c => c.Id));
    }

    [Fact]
    public void Passed_course_is_not_eligible()
    {
        var outcome = Validate(Student(2, passed: [1]), [1], Course(1, 1));

        Assert.Equal([1], Rejected<EnrollmentOutcome.NotEligible>(outcome).CourseIds);
    }

    [Fact]
    public void Course_already_enrolled_is_not_eligible()
    {
        var outcome = Validate(Student(2, enrolled: [1]), [1], Course(1, 1));

        Assert.Equal([1], Rejected<EnrollmentOutcome.NotEligible>(outcome).CourseIds);
    }

    [Fact]
    public void Course_with_an_unpassed_prerequisite_is_not_eligible()
    {
        var outcome = Validate(Student(2), [2], Course(1, 1), Course(2, 2, 1));

        Assert.Equal([2], Rejected<EnrollmentOutcome.NotEligible>(outcome).CourseIds);
    }

    [Fact]
    public void Course_beyond_the_current_semester_is_not_eligible()
    {
        var outcome = Validate(Student(1), [2], Course(1, 1), Course(2, 2));

        Assert.Equal([2], Rejected<EnrollmentOutcome.NotEligible>(outcome).CourseIds);
    }

    [Fact]
    public void Every_ineligible_course_is_reported_together()
    {
        var outcome = Validate(
            Student(1, passed: [1]),
            [1, 2, 3],
            Course(1, 1),
            Course(2, 2),
            OnDay(Course(3, 1), DayOfWeek.Friday, 8, 10)
        );

        Assert.Equal([1, 2], Rejected<EnrollmentOutcome.NotEligible>(outcome).CourseIds);
    }

    [Fact]
    public void Unknown_courses_are_reported_before_ineligible_ones()
    {
        var outcome = Validate(Student(1, passed: [1]), [1, 9], Course(1, 1));

        Rejected<EnrollmentOutcome.CourseNotFound>(outcome);
    }

    [Fact]
    public void Ineligible_courses_are_reported_before_schedule_conflicts()
    {
        var outcome = Validate(
            Student(1, passed: [1]),
            [1, 2, 3],
            Course(1, 1),
            Course(2, 1),
            Course(3, 1)
        );

        Rejected<EnrollmentOutcome.NotEligible>(outcome);
    }

    [Fact]
    public void Overlapping_requested_courses_are_a_conflict_with_the_shared_range()
    {
        var outcome = Validate(
            Student(1),
            [1, 2],
            OnDay(Course(1, 1), DayOfWeek.Wednesday, 16, 18),
            OnDay(Course(2, 1), DayOfWeek.Wednesday, 17, 19)
        );

        var conflict = Assert.Single(
            Rejected<EnrollmentOutcome.ScheduleConflict>(outcome).Conflicts
        );
        Assert.Equal(
            new CourseOverlap(1, 2, DayOfWeek.Wednesday, new TimeOnly(17, 0), new TimeOnly(18, 0)),
            conflict
        );
    }

    [Fact]
    public void Back_to_back_courses_are_allowed()
    {
        var outcome = Validate(
            Student(1),
            [1, 2],
            OnDay(Course(1, 1), DayOfWeek.Monday, 14, 16),
            OnDay(Course(2, 1), DayOfWeek.Monday, 16, 18)
        );

        Rejected<EnrollmentOutcome.Validated>(outcome);
    }

    [Fact]
    public void Course_overlapping_an_enrolled_course_is_a_conflict()
    {
        var outcome = Validate(
            Student(2, enrolled: [1]),
            [2],
            OnDay(Course(1, 1), DayOfWeek.Tuesday, 14, 16),
            OnDay(Course(2, 2), DayOfWeek.Tuesday, 15, 17)
        );

        var conflict = Assert.Single(
            Rejected<EnrollmentOutcome.ScheduleConflict>(outcome).Conflicts
        );
        Assert.Equal(2, conflict.CourseId);
        Assert.Equal(1, conflict.OtherCourseId);
    }

    [Fact]
    public void Every_overlap_across_courses_and_meetings_is_reported()
    {
        var wide = Course(3, 1) with
        {
            Meetings =
            [
                Slot(DayOfWeek.Monday, new TimeOnly(9, 0), new TimeOnly(11, 0)),
                Slot(DayOfWeek.Tuesday, new TimeOnly(9, 0), new TimeOnly(11, 0)),
            ],
        };

        var outcome = Validate(
            Student(1),
            [1, 2, 3],
            OnDay(Course(1, 1), DayOfWeek.Monday, 8, 10),
            OnDay(Course(2, 1), DayOfWeek.Tuesday, 10, 12),
            wide
        );

        var conflicts = Rejected<EnrollmentOutcome.ScheduleConflict>(outcome).Conflicts;
        Assert.Equal(
            [(1, 3, DayOfWeek.Monday), (2, 3, DayOfWeek.Tuesday)],
            conflicts.Select(c => (c.CourseId, c.OtherCourseId, c.Day))
        );
    }

    public class WithSeededCatalog
    {
        private static readonly IReadOnlyList<CourseCandidate> Catalog = SeededCatalog();

        private static int IdOf(string code) => Catalog.Single(c => c.Code == code).Id;

        private static EnrollmentOutcome Enroll(params string[] codes) =>
            EnrollmentRules.Validate(1, Ana(Catalog), [.. codes.Select(IdOf)], Catalog);

        [Fact]
        public void Back_to_back_demo_pair_is_validated()
        {
            var validated = Assert.IsType<EnrollmentOutcome.Validated>(Enroll("FIS101", "BDD201"));

            Assert.Equal(["FIS101", "BDD201"], validated.Enrollment.Courses.Select(c => c.Code));
        }

        [Fact]
        public void Overlapping_demo_pair_conflicts_on_wednesday_evening()
        {
            var conflict = Assert.Single(
                Assert
                    .IsType<EnrollmentOutcome.ScheduleConflict>(Enroll("BDD201", "ALG201"))
                    .Conflicts
            );

            Assert.Equal(DayOfWeek.Wednesday, conflict.Day);
            Assert.Equal(new TimeOnly(17, 0), conflict.Start);
            Assert.Equal(new TimeOnly(18, 0), conflict.End);
        }

        [Fact]
        public void Full_course_is_still_valid_because_seats_are_decided_in_the_transaction()
        {
            Assert.IsType<EnrollmentOutcome.Validated>(Enroll("ALG201"));
        }

        [Theory]
        [InlineData("EST201")] // already enrolled
        [InlineData("MAT101")] // already passed
        [InlineData("FIS201")] // prerequisite FIS101 not passed
        [InlineData("WEB301")] // semester 4 is beyond Ana's semester 3
        public void Courses_the_eligible_list_hides_are_rejected(string code)
        {
            var rejection = Assert.IsType<EnrollmentOutcome.NotEligible>(Enroll(code));

            Assert.Equal([IdOf(code)], rejection.CourseIds);
        }
    }
}

using Aula.Api.Features.Enrollment.ConfirmEnrollment;
using Aula.Api.Shared.Domain;
using static Aula.UnitTests.Shared.EligibilityTestData;

namespace Aula.UnitTests.Enrollment.ConfirmEnrollment;

public class EnrollmentRulesTests
{
    /// <summary>A course with a single section (id <c>SectionId(course)</c>) on one day.</summary>
    private static CourseCandidate OnDay(
        CourseCandidate course,
        DayOfWeek day,
        int start,
        int end
    ) =>
        course with
        {
            Sections =
            [
                new OfferedSection(
                    SectionId(course.Id),
                    [Slot(day, new TimeOnly(start, 0), new TimeOnly(end, 0))]
                ),
            ],
        };

    /// <summary>A course offered in two sections, A (first) and B (second).</summary>
    private static CourseCandidate TwoSections(
        CourseCandidate course,
        (DayOfWeek Day, int Start, int End) a,
        (DayOfWeek Day, int Start, int End) b
    ) =>
        course with
        {
            Sections =
            [
                new OfferedSection(
                    SectionId(course.Id, 0),
                    [Slot(a.Day, new TimeOnly(a.Start, 0), new TimeOnly(a.End, 0))]
                ),
                new OfferedSection(
                    SectionId(course.Id, 1),
                    [Slot(b.Day, new TimeOnly(b.Start, 0), new TimeOnly(b.End, 0))]
                ),
            ],
        };

    private static SectionSelection A(int courseId) => new(courseId, SectionId(courseId, 0));

    private static SectionSelection B(int courseId) => new(courseId, SectionId(courseId, 1));

    private static EnrollmentOutcome Validate(
        StudentProfile? student,
        SectionSelection[] selections,
        params CourseCandidate[] catalog
    ) => EnrollmentRules.Validate(1, student, selections, catalog);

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
    public void A_course_selected_twice_is_reported_even_with_different_sections()
    {
        var catalog = TwoSections(
            Course(1, 1),
            (DayOfWeek.Monday, 8, 10),
            (DayOfWeek.Tuesday, 8, 10)
        );

        var outcome = Validate(Student(1), [A(1), B(1)], catalog);

        Assert.Equal([1], Rejected<EnrollmentOutcome.DuplicateCourse>(outcome).CourseIds);
    }

    [Fact]
    public void Unknown_course_ids_are_reported()
    {
        var outcome = Validate(Student(1), [A(1), A(9), A(7)], Course(1, 1));

        Assert.Equal([7, 9], Rejected<EnrollmentOutcome.CourseNotFound>(outcome).CourseIds);
    }

    [Fact]
    public void A_section_that_does_not_exist_is_reported()
    {
        var outcome = Validate(Student(1), [new SectionSelection(1, 999)], Course(1, 1));

        var rejection = Rejected<EnrollmentOutcome.SectionNotFound>(outcome);
        Assert.Equal([new SectionSelection(1, 999)], rejection.Selections);
    }

    [Fact]
    public void A_section_that_belongs_to_another_course_is_reported()
    {
        var outcome = Validate(
            Student(1),
            [new SectionSelection(1, SectionId(2))],
            OnDay(Course(1, 1), DayOfWeek.Monday, 8, 10),
            OnDay(Course(2, 1), DayOfWeek.Tuesday, 8, 10)
        );

        Rejected<EnrollmentOutcome.SectionNotFound>(outcome);
    }

    [Fact]
    public void Course_that_passes_every_rule_is_validated_with_its_chosen_section()
    {
        var catalog = TwoSections(
            Course(1, 1),
            (DayOfWeek.Monday, 8, 10),
            (DayOfWeek.Tuesday, 8, 10)
        );

        var validated = Rejected<EnrollmentOutcome.Validated>(
            Validate(Student(1), [B(1)], catalog)
        ).Enrollment;

        var choice = Assert.Single(validated.Choices);
        Assert.Equal(1, choice.Course.Id);
        Assert.Equal(SectionId(1, 1), choice.Section.Id);
    }

    [Fact]
    public void Choices_are_ordered_by_course_id()
    {
        var outcome = Validate(
            Student(1),
            [A(3), A(1), A(2)],
            OnDay(Course(1, 1), DayOfWeek.Monday, 8, 10),
            OnDay(Course(2, 1), DayOfWeek.Tuesday, 8, 10),
            OnDay(Course(3, 1), DayOfWeek.Wednesday, 8, 10)
        );

        var validated = Rejected<EnrollmentOutcome.Validated>(outcome).Enrollment;
        Assert.Equal([1, 2, 3], validated.Choices.Select(c => c.Course.Id));
    }

    [Fact]
    public void Passed_course_is_not_eligible()
    {
        var outcome = Validate(Student(2, passed: [1]), [A(1)], Course(1, 1));

        Assert.Equal([1], Rejected<EnrollmentOutcome.NotEligible>(outcome).CourseIds);
    }

    [Fact]
    public void Course_already_enrolled_is_not_eligible()
    {
        var outcome = Validate(Student(2, enrolled: [1]), [A(1)], Course(1, 1));

        Assert.Equal([1], Rejected<EnrollmentOutcome.NotEligible>(outcome).CourseIds);
    }

    [Fact]
    public void Course_with_an_unpassed_prerequisite_is_not_eligible()
    {
        var outcome = Validate(Student(2), [A(2)], Course(1, 1), Course(2, 2, 1));

        Assert.Equal([2], Rejected<EnrollmentOutcome.NotEligible>(outcome).CourseIds);
    }

    [Fact]
    public void Course_beyond_the_current_semester_is_not_eligible()
    {
        var outcome = Validate(Student(1), [A(2)], Course(1, 1), Course(2, 2));

        Assert.Equal([2], Rejected<EnrollmentOutcome.NotEligible>(outcome).CourseIds);
    }

    [Fact]
    public void Every_ineligible_course_is_reported_together()
    {
        var outcome = Validate(
            Student(1, passed: [1]),
            [A(1), A(2), A(3)],
            Course(1, 1),
            Course(2, 2),
            OnDay(Course(3, 1), DayOfWeek.Friday, 8, 10)
        );

        Assert.Equal([1, 2], Rejected<EnrollmentOutcome.NotEligible>(outcome).CourseIds);
    }

    [Fact]
    public void Unknown_courses_are_reported_before_ineligible_ones()
    {
        Rejected<EnrollmentOutcome.CourseNotFound>(
            Validate(Student(1, passed: [1]), [A(1), A(9)], Course(1, 1))
        );
    }

    [Fact]
    public void Ineligible_courses_are_reported_before_schedule_conflicts()
    {
        var outcome = Validate(
            Student(1, passed: [1]),
            [A(1), A(2), A(3)],
            Course(1, 1),
            Course(2, 1),
            Course(3, 1)
        );

        Rejected<EnrollmentOutcome.NotEligible>(outcome);
    }

    [Fact]
    public void Overlapping_chosen_sections_are_a_conflict_with_the_shared_range()
    {
        var outcome = Validate(
            Student(1),
            [A(1), A(2)],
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
    public void Only_the_chosen_section_counts_so_the_other_one_resolves_the_conflict()
    {
        var first = OnDay(Course(1, 1), DayOfWeek.Wednesday, 16, 18);
        var second = TwoSections(
            Course(2, 1),
            (DayOfWeek.Wednesday, 17, 19), // overlaps the first course
            (DayOfWeek.Thursday, 17, 19) // does not
        );

        Rejected<EnrollmentOutcome.ScheduleConflict>(
            Validate(Student(1), [A(1), A(2)], first, second)
        );
        Rejected<EnrollmentOutcome.Validated>(Validate(Student(1), [A(1), B(2)], first, second));
    }

    [Fact]
    public void Back_to_back_sections_are_allowed()
    {
        var outcome = Validate(
            Student(1),
            [A(1), A(2)],
            OnDay(Course(1, 1), DayOfWeek.Monday, 14, 16),
            OnDay(Course(2, 1), DayOfWeek.Monday, 16, 18)
        );

        Rejected<EnrollmentOutcome.Validated>(outcome);
    }

    [Fact]
    public void Section_overlapping_the_section_the_student_is_enrolled_in_is_a_conflict()
    {
        var enrolledCourse = TwoSections(
            Course(1, 1),
            (DayOfWeek.Tuesday, 14, 16),
            (DayOfWeek.Friday, 14, 16)
        );
        var student = Student(2) with { Enrolled = [new EnrolledSection(1, SectionId(1, 0))] };

        var outcome = Validate(
            student,
            [A(2)],
            enrolledCourse,
            OnDay(Course(2, 2), DayOfWeek.Tuesday, 15, 17)
        );

        var conflict = Assert.Single(
            Rejected<EnrollmentOutcome.ScheduleConflict>(outcome).Conflicts
        );
        Assert.Equal(2, conflict.CourseId);
        Assert.Equal(1, conflict.OtherCourseId);
    }

    [Fact]
    public void The_enrolled_course_only_blocks_the_time_of_the_section_the_student_is_in()
    {
        var enrolledCourse = TwoSections(
            Course(1, 1),
            (DayOfWeek.Tuesday, 14, 16), // not the student's
            (DayOfWeek.Friday, 14, 16) // the student's
        );
        var student = Student(2) with { Enrolled = [new EnrolledSection(1, SectionId(1, 1))] };

        var outcome = Validate(
            student,
            [A(2)],
            enrolledCourse,
            OnDay(Course(2, 2), DayOfWeek.Tuesday, 15, 17)
        );

        Rejected<EnrollmentOutcome.Validated>(outcome);
    }

    [Fact]
    public void Every_overlap_across_courses_and_meetings_is_reported()
    {
        var wide = Course(3, 1) with
        {
            Sections =
            [
                new OfferedSection(
                    SectionId(3),
                    [
                        Slot(DayOfWeek.Monday, new TimeOnly(9, 0), new TimeOnly(11, 0)),
                        Slot(DayOfWeek.Tuesday, new TimeOnly(9, 0), new TimeOnly(11, 0)),
                    ]
                ),
            ],
        };

        var outcome = Validate(
            Student(1),
            [A(1), A(2), A(3)],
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

        private static SectionSelection Pick(string code, int sectionIndex) =>
            new(IdOf(code), SectionId(IdOf(code), sectionIndex));

        private static EnrollmentOutcome Enroll(params SectionSelection[] selections) =>
            EnrollmentRules.Validate(1, Ana(Catalog), selections, Catalog);

        [Fact]
        public void Back_to_back_demo_pair_is_validated()
        {
            var validated = Assert.IsType<EnrollmentOutcome.Validated>(
                Enroll(Pick("FIS101", 0), Pick("BDD201", 0))
            );

            Assert.Equal(
                ["FIS101", "BDD201"],
                validated.Enrollment.Choices.Select(c => c.Course.Code)
            );
        }

        [Fact]
        public void The_demo_clash_is_between_the_first_sections_of_databases_and_algorithms()
        {
            var conflict = Assert.Single(
                Assert
                    .IsType<EnrollmentOutcome.ScheduleConflict>(
                        Enroll(Pick("BDD201", 0), Pick("ALG201", 0))
                    )
                    .Conflicts
            );

            Assert.Equal(DayOfWeek.Wednesday, conflict.Day);
            Assert.Equal(new TimeOnly(17, 0), conflict.Start);
            Assert.Equal(new TimeOnly(18, 0), conflict.End);
        }

        [Fact]
        public void Choosing_the_second_section_of_algorithms_resolves_the_clash()
        {
            Assert.IsType<EnrollmentOutcome.Validated>(
                Enroll(Pick("BDD201", 0), Pick("ALG201", 1))
            );
        }

        [Fact]
        public void Physics_second_section_is_back_to_back_with_the_enrolled_statistics_section()
        {
            // Ana's EST201 is section A (Tue, Thu 14-16): FIS101 B (Tue, Thu 12-14) ends exactly when it starts.
            Assert.IsType<EnrollmentOutcome.Validated>(Enroll(Pick("FIS101", 1)));
        }

        [Fact]
        public void A_section_overlapping_the_enrolled_statistics_section_is_a_conflict()
        {
            var catalog = Catalog
                .Select(c =>
                    c.Code == "BDD201"
                        ? c with
                        {
                            Sections =
                            [
                                new OfferedSection(
                                    SectionId(c.Id),
                                    [
                                        Slot(
                                            DayOfWeek.Tuesday,
                                            new TimeOnly(15, 0),
                                            new TimeOnly(17, 0)
                                        ),
                                    ]
                                ),
                            ],
                        }
                        : c
                )
                .ToList();

            var outcome = EnrollmentRules.Validate(1, Ana(catalog), [Pick("BDD201", 0)], catalog);

            var conflict = Assert.Single(
                Assert.IsType<EnrollmentOutcome.ScheduleConflict>(outcome).Conflicts
            );
            Assert.Equal(IdOf("EST201"), conflict.OtherCourseId);
        }

        [Fact]
        public void Full_course_is_still_valid_because_seats_are_decided_in_the_transaction()
        {
            Assert.IsType<EnrollmentOutcome.Validated>(Enroll(Pick("ALG201", 1)));
        }

        [Theory]
        [InlineData("EST201")] // already enrolled
        [InlineData("MAT101")] // already passed
        [InlineData("FIS201")] // prerequisite FIS101 not passed
        [InlineData("WEB301")] // semester 4 is beyond Ana's semester 3
        public void Courses_the_eligible_list_hides_are_rejected(string code)
        {
            var rejection = Assert.IsType<EnrollmentOutcome.NotEligible>(Enroll(Pick(code, 0)));

            Assert.Equal([IdOf(code)], rejection.CourseIds);
        }
    }
}

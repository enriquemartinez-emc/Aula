using Aula.Api.Shared.Domain;
using Aula.Api.Shared.Persistence;

namespace Aula.UnitTests.Shared;

/// <summary>The demo data has to be a state the app itself could have reached.</summary>
public sealed class SeedDataTests
{
    private static readonly IReadOnlyList<CourseCandidate> Catalog =
        EligibilityTestData.SeededCatalog();

    private static CourseCandidate Course(string code) => Catalog.Single(c => c.Code == code);

    [Fact]
    public void There_are_enough_students_for_several_pages()
    {
        Assert.Equal(40, SeedData.Students.Count);
        Assert.Equal(40, SeedData.Students.Select(s => s.Email).Distinct().Count());
    }

    [Fact]
    public void Nobody_has_passed_or_enrolled_beyond_their_semester_and_prerequisites()
    {
        foreach (var student in SeedData.Students)
        {
            foreach (var code in student.PassedCodes.Concat(student.EnrolledCodes))
            {
                var course = Course(code);
                Assert.True(course.Semester <= student.CurrentSemester, $"{student.Name}: {code}");
                Assert.All(course.Prerequisites, prerequisite =>
                    Assert.Contains(prerequisite.Code, student.PassedCodes)
                );
            }

            Assert.Empty(student.EnrolledCodes.Intersect(student.PassedCodes));
        }
    }

    [Fact]
    public void Nobody_has_two_classes_at_once()
    {
        foreach (var student in SeedData.Students)
        {
            // Enrollments are seeded into each course's first section.
            var booked = student
                .EnrolledCodes.Select(code => Course(code))
                .Select(course => new BookedCourse(course.Id, course.Sections[0].Meetings))
                .ToList();

            var clashes = booked.SelectMany(
                (first, index) =>
                    booked.Skip(index + 1).SelectMany(other => ScheduleRules.Overlaps(first, other))
            );

            Assert.Empty(clashes);
        }
    }

    [Fact]
    public void Every_course_has_room_for_its_students()
    {
        foreach (var course in SeedData.Courses)
        {
            Assert.InRange(SeedData.SeatsTaken(course), 0, course.MaxCapacity);
        }
    }
}

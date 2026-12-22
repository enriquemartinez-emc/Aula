using Microsoft.EntityFrameworkCore;

namespace Aula.Api.Shared.Persistence;

public sealed class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Student> Students => Set<Student>();
    public DbSet<Admin> Admins => Set<Admin>();
    public DbSet<Course> Courses => Set<Course>();
    public DbSet<CourseSection> CourseSections => Set<CourseSection>();
    public DbSet<CourseMeeting> CourseMeetings => Set<CourseMeeting>();
    public DbSet<CoursePrerequisite> CoursePrerequisites => Set<CoursePrerequisite>();
    public DbSet<CourseRecord> CourseRecords => Set<CourseRecord>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Student>(student =>
        {
            student.Property(s => s.Name).HasMaxLength(200);
            student.Property(s => s.Email).HasMaxLength(254);
            student.HasIndex(s => s.Email).IsUnique();
            student.ToTable(t =>
                t.HasCheckConstraint("ck_students_semester", "\"CurrentSemester\" >= 1")
            );
        });

        modelBuilder.Entity<Admin>(admin =>
        {
            admin.Property(a => a.Name).HasMaxLength(200);
            admin.Property(a => a.Email).HasMaxLength(254);
            admin.HasIndex(a => a.Email).IsUnique();
        });

        modelBuilder.Entity<Course>(course =>
        {
            course.Property(c => c.Code).HasMaxLength(20);
            course.Property(c => c.Name).HasMaxLength(200);
            course.HasIndex(c => c.Code).IsUnique();
            course.ToTable(t =>
            {
                t.HasCheckConstraint("ck_courses_semester", "\"Semester\" >= 1");
                t.HasCheckConstraint("ck_courses_max_capacity", "\"MaxCapacity\" > 0");
                t.HasCheckConstraint("ck_courses_enrolled_count", "\"EnrolledCount\" >= 0");
                t.HasCheckConstraint(
                    "ck_courses_enrolled_within_capacity",
                    "\"EnrolledCount\" <= \"MaxCapacity\""
                );
            });
        });

        modelBuilder.Entity<CourseSection>(section =>
        {
            section
                .HasOne<Course>()
                .WithMany(c => c.Sections)
                .HasForeignKey(s => s.CourseId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<CourseMeeting>(meeting =>
        {
            meeting.Property(m => m.Day).HasConversion<string>().HasMaxLength(9);
            meeting
                .HasOne<CourseSection>()
                .WithMany(s => s.Meetings)
                .HasForeignKey(m => m.SectionId)
                .OnDelete(DeleteBehavior.Cascade);
            meeting.ToTable(t =>
                t.HasCheckConstraint("ck_course_meetings_time_range", "\"StartTime\" < \"EndTime\"")
            );
        });

        modelBuilder.Entity<CoursePrerequisite>(prerequisite =>
        {
            prerequisite.HasKey(p => new { p.CourseId, p.PrerequisiteCourseId });
            prerequisite
                .HasOne(p => p.Course)
                .WithMany(c => c.Prerequisites)
                .HasForeignKey(p => p.CourseId)
                .OnDelete(DeleteBehavior.Cascade);
            prerequisite
                .HasOne(p => p.Prerequisite)
                .WithMany()
                .HasForeignKey(p => p.PrerequisiteCourseId)
                .OnDelete(DeleteBehavior.Restrict);
            prerequisite.ToTable(t =>
                t.HasCheckConstraint(
                    "ck_course_prerequisites_not_self",
                    "\"CourseId\" <> \"PrerequisiteCourseId\""
                )
            );
        });

        modelBuilder.Entity<CourseRecord>(record =>
        {
            record.HasKey(r => new { r.StudentId, r.CourseId });
            record.Property(r => r.Status).HasConversion<string>().HasMaxLength(10);
            record
                .HasOne<Student>()
                .WithMany(s => s.Records)
                .HasForeignKey(r => r.StudentId)
                .OnDelete(DeleteBehavior.Cascade);
            record
                .HasOne(r => r.Course)
                .WithMany()
                .HasForeignKey(r => r.CourseId)
                .OnDelete(DeleteBehavior.Restrict);
            record
                .HasOne(r => r.Section)
                .WithMany()
                .HasForeignKey(r => r.SectionId)
                .OnDelete(DeleteBehavior.Restrict);
            record.ToTable(t =>
                t.HasCheckConstraint(
                    "ck_course_records_enrolled_has_section",
                    "\"Status\" <> 'Enrolled' OR \"SectionId\" IS NOT NULL"
                )
            );
        });
    }
}

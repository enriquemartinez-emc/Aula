using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Aula.Api.Shared.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddCourseCapacity : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "EnrolledCount",
                table: "Courses",
                type: "integer",
                nullable: false,
                defaultValue: 0
            );

            migrationBuilder.AddColumn<int>(
                name: "MaxCapacity",
                table: "Courses",
                type: "integer",
                nullable: false,
                defaultValue: 30
            );

            // Existing rows get a sane capacity and a count that matches their enrolled records,
            // so the new check constraints hold from the start.
            migrationBuilder.Sql(
                """
                UPDATE "Courses" c
                SET "EnrolledCount" = (
                    SELECT COUNT(*) FROM "CourseRecords" r
                    WHERE r."CourseId" = c."Id" AND r."Status" = 'Enrolled'
                );
                """
            );

            migrationBuilder.AddCheckConstraint(
                name: "ck_courses_enrolled_count",
                table: "Courses",
                sql: "\"EnrolledCount\" >= 0"
            );

            migrationBuilder.AddCheckConstraint(
                name: "ck_courses_enrolled_within_capacity",
                table: "Courses",
                sql: "\"EnrolledCount\" <= \"MaxCapacity\""
            );

            migrationBuilder.AddCheckConstraint(
                name: "ck_courses_max_capacity",
                table: "Courses",
                sql: "\"MaxCapacity\" > 0"
            );
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "ck_courses_enrolled_count",
                table: "Courses"
            );

            migrationBuilder.DropCheckConstraint(
                name: "ck_courses_enrolled_within_capacity",
                table: "Courses"
            );

            migrationBuilder.DropCheckConstraint(name: "ck_courses_max_capacity", table: "Courses");

            migrationBuilder.DropColumn(name: "EnrolledCount", table: "Courses");

            migrationBuilder.DropColumn(name: "MaxCapacity", table: "Courses");
        }
    }
}

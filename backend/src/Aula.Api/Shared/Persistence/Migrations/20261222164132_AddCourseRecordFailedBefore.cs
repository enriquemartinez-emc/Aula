using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Aula.Api.Shared.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddCourseRecordFailedBefore : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "FailedBefore",
                table: "CourseRecords",
                type: "boolean",
                nullable: false,
                defaultValue: false
            );
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(name: "FailedBefore", table: "CourseRecords");
        }
    }
}

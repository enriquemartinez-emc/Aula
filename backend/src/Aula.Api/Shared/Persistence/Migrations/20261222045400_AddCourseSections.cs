using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Aula.Api.Shared.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddCourseSections : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_CourseMeetings_Courses_CourseId",
                table: "CourseMeetings"
            );

            migrationBuilder.RenameColumn(
                name: "CourseId",
                table: "CourseMeetings",
                newName: "SectionId"
            );

            migrationBuilder.RenameIndex(
                name: "IX_CourseMeetings_CourseId",
                table: "CourseMeetings",
                newName: "IX_CourseMeetings_SectionId"
            );

            migrationBuilder.AddColumn<int>(
                name: "SectionId",
                table: "CourseRecords",
                type: "integer",
                nullable: true
            );

            migrationBuilder.CreateTable(
                name: "CourseSections",
                columns: table => new
                {
                    Id = table
                        .Column<int>(type: "integer", nullable: false)
                        .Annotation(
                            "Npgsql:ValueGenerationStrategy",
                            NpgsqlValueGenerationStrategy.IdentityByDefaultColumn
                        ),
                    CourseId = table.Column<int>(type: "integer", nullable: false),
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CourseSections", x => x.Id);
                    table.ForeignKey(
                        name: "FK_CourseSections_Courses_CourseId",
                        column: x => x.CourseId,
                        principalTable: "Courses",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade
                    );
                }
            );

            // Existing data: every course becomes one section. Meetings still hold their course id in
            // SectionId (renamed above), and enrolled records get their course's section.
            migrationBuilder.Sql(
                """
                INSERT INTO "CourseSections" ("CourseId") SELECT "Id" FROM "Courses" ORDER BY "Id";

                UPDATE "CourseMeetings" m
                SET "SectionId" = s."Id"
                FROM "CourseSections" s
                WHERE s."CourseId" = m."SectionId";

                UPDATE "CourseRecords" r
                SET "SectionId" = s."Id"
                FROM "CourseSections" s
                WHERE s."CourseId" = r."CourseId" AND r."Status" = 'Enrolled';
                """
            );

            migrationBuilder.CreateIndex(
                name: "IX_CourseRecords_SectionId",
                table: "CourseRecords",
                column: "SectionId"
            );

            migrationBuilder.AddCheckConstraint(
                name: "ck_course_records_enrolled_has_section",
                table: "CourseRecords",
                sql: "\"Status\" <> 'Enrolled' OR \"SectionId\" IS NOT NULL"
            );

            migrationBuilder.CreateIndex(
                name: "IX_CourseSections_CourseId",
                table: "CourseSections",
                column: "CourseId"
            );

            migrationBuilder.AddForeignKey(
                name: "FK_CourseMeetings_CourseSections_SectionId",
                table: "CourseMeetings",
                column: "SectionId",
                principalTable: "CourseSections",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade
            );

            migrationBuilder.AddForeignKey(
                name: "FK_CourseRecords_CourseSections_SectionId",
                table: "CourseRecords",
                column: "SectionId",
                principalTable: "CourseSections",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict
            );
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_CourseMeetings_CourseSections_SectionId",
                table: "CourseMeetings"
            );

            migrationBuilder.DropForeignKey(
                name: "FK_CourseRecords_CourseSections_SectionId",
                table: "CourseRecords"
            );

            migrationBuilder.DropTable(name: "CourseSections");

            migrationBuilder.DropIndex(name: "IX_CourseRecords_SectionId", table: "CourseRecords");

            migrationBuilder.DropCheckConstraint(
                name: "ck_course_records_enrolled_has_section",
                table: "CourseRecords"
            );

            migrationBuilder.DropColumn(name: "SectionId", table: "CourseRecords");

            migrationBuilder.RenameColumn(
                name: "SectionId",
                table: "CourseMeetings",
                newName: "CourseId"
            );

            migrationBuilder.RenameIndex(
                name: "IX_CourseMeetings_SectionId",
                table: "CourseMeetings",
                newName: "IX_CourseMeetings_CourseId"
            );

            migrationBuilder.AddForeignKey(
                name: "FK_CourseMeetings_Courses_CourseId",
                table: "CourseMeetings",
                column: "CourseId",
                principalTable: "Courses",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade
            );
        }
    }
}

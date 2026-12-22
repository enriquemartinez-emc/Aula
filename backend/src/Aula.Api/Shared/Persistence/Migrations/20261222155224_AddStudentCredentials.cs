using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Aula.Api.Shared.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddStudentCredentials : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Email",
                table: "Students",
                type: "character varying(254)",
                maxLength: 254,
                nullable: false,
                defaultValue: ""
            );

            migrationBuilder.AddColumn<string>(
                name: "PasswordHash",
                table: "Students",
                type: "text",
                nullable: false,
                defaultValue: ""
            );

            // Existing students get a unique placeholder address and no password, so they can't sign in
            // until one is set. The index needs the addresses to be distinct.
            migrationBuilder.Sql(
                """
                UPDATE "Students" SET "Email" = 'student' || "Id" || '@aula.invalid';
                """
            );

            migrationBuilder.CreateIndex(
                name: "IX_Students_Email",
                table: "Students",
                column: "Email",
                unique: true
            );
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(name: "IX_Students_Email", table: "Students");

            migrationBuilder.DropColumn(name: "Email", table: "Students");

            migrationBuilder.DropColumn(name: "PasswordHash", table: "Students");
        }
    }
}

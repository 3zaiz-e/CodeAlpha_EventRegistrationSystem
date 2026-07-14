using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CodeAlpha_EventRegistrationSystem.Migrations
{
    public partial class UpdateRegistrationModel : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Registrations_Attendees_AttendeeId",
                table: "Registrations");

            migrationBuilder.DropTable(
                name: "Attendees");

            migrationBuilder.DropIndex(
                name: "IX_Registrations_AttendeeId",
                table: "Registrations");

            migrationBuilder.RenameColumn(
                name: "RegistrationDate",
                table: "Registrations",
                newName: "TicketCode");

            migrationBuilder.RenameColumn(
                name: "ConfirmationCode",
                table: "Registrations",
                newName: "QrCodeBase64");

            migrationBuilder.RenameColumn(
                name: "AttendeeId",
                table: "Registrations",
                newName: "IsCheckedIn");

            migrationBuilder.AddColumn<string>(
                name: "Email",
                table: "Registrations",
                type: "TEXT",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "FullName",
                table: "Registrations",
                type: "TEXT",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "PhoneNumber",
                table: "Registrations",
                type: "TEXT",
                nullable: false,
                defaultValue: "");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Email",
                table: "Registrations");

            migrationBuilder.DropColumn(
                name: "FullName",
                table: "Registrations");

            migrationBuilder.DropColumn(
                name: "PhoneNumber",
                table: "Registrations");

            migrationBuilder.RenameColumn(
                name: "TicketCode",
                table: "Registrations",
                newName: "RegistrationDate");

            migrationBuilder.RenameColumn(
                name: "QrCodeBase64",
                table: "Registrations",
                newName: "ConfirmationCode");

            migrationBuilder.RenameColumn(
                name: "IsCheckedIn",
                table: "Registrations",
                newName: "AttendeeId");

            migrationBuilder.CreateTable(
                name: "Attendees",
                columns: table => new
                {
                    Id = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    Email = table.Column<string>(type: "TEXT", maxLength: 150, nullable: false),
                    FullName = table.Column<string>(type: "TEXT", maxLength: 100, nullable: false),
                    PhoneNumber = table.Column<string>(type: "TEXT", maxLength: 20, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Attendees", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Registrations_AttendeeId",
                table: "Registrations",
                column: "AttendeeId");

            migrationBuilder.AddForeignKey(
                name: "FK_Registrations_Attendees_AttendeeId",
                table: "Registrations",
                column: "AttendeeId",
                principalTable: "Attendees",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}

using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CodeAlpha_EventRegistrationSystem.Migrations
{

    public partial class AddHallNumber : Migration
    {
       
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "IsFree",
                table: "Events");

            migrationBuilder.AddColumn<string>(
                name: "HallNumber",
                table: "Events",
                type: "TEXT",
                nullable: false,
                defaultValue: "");
        }

        
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "HallNumber",
                table: "Events");

            migrationBuilder.AddColumn<bool>(
                name: "IsFree",
                table: "Events",
                type: "INTEGER",
                nullable: false,
                defaultValue: false);
        }
    }
}

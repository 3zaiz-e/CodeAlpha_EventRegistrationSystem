using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CodeAlpha_EventRegistrationSystem.Migrations
{
   
    public partial class AddLecturerToEvents : Migration
    {
     
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "LecturerName",
                table: "Events",
                type: "TEXT",
                nullable: false,
                defaultValue: "");
        }

      
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "LecturerName",
                table: "Events");
        }
    }
}

using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CodeAlpha_EventRegistrationSystem.Migrations
{
    
    public partial class AddSeatNumberToRegistration : Migration
    {
        
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "SeatNumber",
                table: "Registrations",
                type: "TEXT",
                nullable: false,
                defaultValue: "");
        }

       
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "SeatNumber",
                table: "Registrations");
        }
    }
}

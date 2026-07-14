using System.ComponentModel.DataAnnotations;

namespace CodeAlpha_EventRegistrationSystem.Models
{
    public class Registration
    {
        public int Id { get; set; }

        [Required]
        public string FullName { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        public string PhoneNumber { get; set; } = string.Empty;

   
        public string TicketCode { get; set; } = string.Empty;

     
        public string QrCodeBase64 { get; set; } = string.Empty;

   
        public bool IsCheckedIn { get; set; } = false;
        public string SeatNumber { get; set; } = string.Empty; 
   
        public int EventId { get; set; }
        public Event? Event { get; set; }
    }
}
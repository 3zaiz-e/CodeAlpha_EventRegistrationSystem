using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace CodeAlpha_EventRegistrationSystem.Models
{
    public class Attendee
    {
        public int Id { get; set; }

        [Required]
        [MaxLength(100)]
        public string FullName { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        [MaxLength(150)]
        public string Email { get; set; } = string.Empty;

        [Required]
        [Phone]
        [MaxLength(20)]
        public string PhoneNumber { get; set; } = string.Empty;

      
        public List<Registration> Registrations { get; set; } = new List<Registration>();
    }
}
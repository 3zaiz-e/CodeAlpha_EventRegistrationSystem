using System;
using System.ComponentModel.DataAnnotations;

namespace CodeAlpha_EventRegistrationSystem.DTOs
{
    public class EventDto
    {
        [Required]
        [MaxLength(100)]
        public string Title { get; set; } = string.Empty;

        [Required]
        [MaxLength(500)]
        public string Description { get; set; } = string.Empty;

        [Required]
        public DateTime EventDate { get; set; }

        [Required]
        [MaxLength(150)]
        public string Location { get; set; } = string.Empty;

        [Required]
        [Range(1, 10000)]
        public int MaxCapacity { get; set; }
    }
}
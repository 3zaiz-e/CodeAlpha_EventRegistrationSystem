using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using CodeAlpha_EventRegistrationSystem.Data;
using CodeAlpha_EventRegistrationSystem.Models;
using QRCoder;
using OfficeOpenXml;
using System.IO;

namespace CodeAlpha_EventRegistrationSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [AllowAnonymous]
    public class EventsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public EventsController(AppDbContext context)
        {
            _context = context;
        }

     
        [HttpGet]
        public async Task<ActionResult<object>> GetEvents(
            [FromQuery] string? search,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 6)
        {
            var query = _context.Events.Include(e => e.Registrations).AsQueryable();

            if (!string.IsNullOrEmpty(search))
            {
                query = query.Where(e => e.Title.Contains(search) || e.Location.Contains(search));
            }

            var totalEvents = await query.CountAsync();
            var rawEvents = await query
                .OrderBy(e => e.EventDate)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            var events = rawEvents.Select(e => new
            {
                id = e.Id,
                title = e.Title,
                description = e.Description,
                eventDate = e.EventDate,
                location = e.Location,
                maxCapacity = e.MaxCapacity,
                isFree = e.IsFree,
                price = e.Price,
                lecturerName = e.LecturerName, 
                currentRegistrations = e.Registrations.Count,
                isFull = e.Registrations.Count >= e.MaxCapacity,
                bookedSeats = e.Registrations.Select(r => r.SeatNumber).ToList()
            }).ToList();

            return Ok(new
            {
                totalEvents,
                page,
                pageSize,
                events
            });
        }
        [HttpPost("{id}/register")]
        public async Task<IActionResult> RegisterForEvent(int id, [FromBody] Registration registration)
        {
            var @event = await _context.Events
                .Include(e => e.Registrations)
                .FirstOrDefaultAsync(e => e.Id == id);

            if (@event == null)
                return NotFound(new { message = "الإيفينت غير موجود!" });

            if (@event.Registrations.Count >= @event.MaxCapacity)
                return BadRequest(new { message = "عذراً، هذا الإيفينت مكتمل العدد تماماً!" });

            bool isSeatBooked = @event.Registrations.Any(r => r.SeatNumber.Equals(registration.SeatNumber, StringComparison.OrdinalIgnoreCase));
            if (isSeatBooked)
            {
                return BadRequest(new { message = "هذا المقعد محجوز بالفعل! يرجى اختيار مقعد آخر." });
            }

          
            var conflictingRegistration = await _context.Registrations
                .Include(r => r.Event)
                .FirstOrDefaultAsync(r =>
                    (r.Email.ToLower() == registration.Email.ToLower() || r.PhoneNumber == registration.PhoneNumber)
                    && r.Event.EventDate == @event.EventDate 
                    && r.EventId != id); 

            if (conflictingRegistration != null)
            {
                return BadRequest(new
                {
                    message = $"خطأ في الحجز! لديك بالفعل حجز نشط في إيفينت '{conflictingRegistration.Event.Title}' في نفس هذا الوقت تماماً ({conflictingRegistration.Event.EventDate:dd/MM/yyyy hh:mm tt}). يرجى اختيار وقت آخر."
                });
            }

            registration.TicketCode = $"EV-{Guid.NewGuid().ToString().Substring(0, 8).ToUpper()}";
            registration.EventId = id;

          
            string qrText = $"🎟️ EVENT TICKET 🎟️\n" +
                            $"----------------------\n" +
                            $"Name: {registration.FullName}\n" +
                            $"Phone: {registration.PhoneNumber}\n" +
                            $"Email: {registration.Email}\n" +
                            $"Event: {@event.Title}\n" +
                            $"Seat: {registration.SeatNumber}\n" +
                            $"Ticket Code: {registration.TicketCode}\n" +
                            $"----------------------\n" +
                            $"Welcome to Eventor!";

            using (QRCodeGenerator qrGenerator = new QRCodeGenerator())
            {
                QRCodeData qrCodeData = qrGenerator.CreateQrCode(qrText, QRCodeGenerator.ECCLevel.Q);
                using (PngByteQRCode qrCode = new PngByteQRCode(qrCodeData))
                {
                    byte[] qrCodeBytes = qrCode.GetGraphic(20);
                    registration.QrCodeBase64 = $"data:image/png;base64,{Convert.ToBase64String(qrCodeBytes)}";
                }
            }

            _context.Registrations.Add(registration);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                eventName = @event.Title,
                eventDate = @event.EventDate,
                ticketCode = registration.TicketCode,
                seatNumber = registration.SeatNumber,
                qrCode = registration.QrCodeBase64
            });
        }

  
        [HttpPost]
        public async Task<ActionResult<Event>> CreateEvent(Event @event)
        {
            _context.Events.Add(@event);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetEvents), new { id = @event.Id }, @event);
        }

    
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateEvent(int id, [FromBody] Event updatedEvent)
        {
            if (id != updatedEvent.Id)
                return BadRequest(new { message = "ID mismatch" });

            var existingEvent = await _context.Events
                .Include(e => e.Registrations)
                .FirstOrDefaultAsync(e => e.Id == id);

            if (existingEvent == null)
                return NotFound(new { message = "الإيفينت غير موجود لتعديله!" });

  
            if (updatedEvent.MaxCapacity < existingEvent.Registrations.Count)
            {
                return BadRequest(new { message = $"لا يمكن تقليل السعة لأقل من عدد الحجوزات الحالية ({existingEvent.Registrations.Count} مقاعد محجوزة بالفعل)." });
            }

       
            existingEvent.Title = updatedEvent.Title;
            existingEvent.Description = updatedEvent.Description;
            existingEvent.EventDate = updatedEvent.EventDate;
            existingEvent.Location = updatedEvent.Location;
            existingEvent.MaxCapacity = updatedEvent.MaxCapacity;
            existingEvent.IsFree = updatedEvent.IsFree;
            existingEvent.Price = updatedEvent.Price;
            existingEvent.LecturerName = updatedEvent.LecturerName; 

            _context.Entry(existingEvent).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!EventExists(id))
                {
                    return NotFound();
                }
                else
                {
                    throw;
                }
            }

            return Ok(new { message = "تم تعديل بيانات الإيفينت بنجاح!" });
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteEvent(int id)
        {
            var @event = await _context.Events.FindAsync(id);
            if (@event == null) return NotFound();

            _context.Events.Remove(@event);
            await _context.SaveChangesAsync();
            return NoContent();
        }

   
        [HttpGet("{id}/export-attendees")]
        public async Task<IActionResult> ExportAttendees(int id)
        {
            var @event = await _context.Events
                .Include(e => e.Registrations)
                .FirstOrDefaultAsync(e => e.Id == id);

            if (@event == null) return NotFound(new { message = "الإيفينت غير موجود!" });

            OfficeOpenXml.ExcelPackage.LicenseContext = OfficeOpenXml.LicenseContext.NonCommercial;

            using (var package = new ExcelPackage())
            {
                var worksheet = package.Workbook.Worksheets.Add("Attendees List");

                worksheet.Cells[1, 1].Value = "Full Name";
                worksheet.Cells[1, 2].Value = "Email Address";
                worksheet.Cells[1, 3].Value = "Phone Number";
                worksheet.Cells[1, 4].Value = "Seat No.";
                worksheet.Cells[1, 5].Value = "Ticket Code";
                worksheet.Cells[1, 6].Value = "Attendance Status";

                using (var range = worksheet.Cells[1, 1, 1, 6])
                {
                    range.Style.Font.Bold = true;
                    range.Style.Fill.PatternType = OfficeOpenXml.Style.ExcelFillStyle.Solid;
                    range.Style.Fill.BackgroundColor.SetColor(System.Drawing.Color.Indigo);
                    range.Style.Font.Color.SetColor(System.Drawing.Color.White);
                }

                int row = 2;
                foreach (var reg in @event.Registrations)
                {
                    worksheet.Cells[row, 1].Value = reg.FullName;
                    worksheet.Cells[row, 2].Value = reg.Email;
                    worksheet.Cells[row, 3].Value = reg.PhoneNumber;
                    worksheet.Cells[row, 4].Value = reg.SeatNumber;
                    worksheet.Cells[row, 5].Value = reg.TicketCode;
                    worksheet.Cells[row, 6].Value = reg.IsCheckedIn ? "Attended" : "No-Show";
                    row++;
                }

                worksheet.Cells.AutoFitColumns();
                var stream = new MemoryStream();
                package.SaveAs(stream);
                stream.Position = 0;

                string fileName = $"Attendees_{@event.Title.Replace(" ", "_")}.xlsx";
                return File(stream, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", fileName);
            }
        }

        private bool EventExists(int id)
        {
            return _context.Events.Any(e => e.Id == id);
        }
    }
}
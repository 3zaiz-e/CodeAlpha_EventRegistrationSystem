
let allEventsList = [];
let activeEventBookedSeats = [];
let currentlySelectedSeat = null;
let isAdminLoggedIn = false;


const initialMockEvents = [
    {
        id: 1718100000000,
        title: "Eventor Tech Summit 2026",
        lecturerName: "Eng. Youssef Al-Azaizy",
        description: "انضم إلينا في المؤتمر السنوي الأكبر لمناقشة أحدث تقنيات الـ .NET والـ Web Architecture وتطبيقات الذكاء الاصطناعي بمشاركة كبار مهندسي البرمجيات.",
        eventDate: "2026-08-15T18:00",
        location: "Grand Nile Tower, Cairo",
        maxCapacity: 36,
        isFree: false,
        price: 250,
        currentRegistrations: 2,
        isFull: false,
        bookedSeats: ["A3", "B5"],
        registrations: [
            { fullName: "Ahmed Ali", email: "ahmed@example.com", phoneNumber: "01012345678", seatNumber: "A3" },
            { fullName: "Sara Mohamed", email: "sara@example.com", phoneNumber: "01212345678", seatNumber: "B5" }
        ]
    },
    {
        id: 1718200000000,
        title: "ASP.NET Core Best Practices",
        lecturerName: "Ali Halim & Fadi Mohamed",
        description: "ورشة عمل متقدمة لبناء تطبيقات سحابية آمنة ومستقرة، والتعرف على كواليس الـ Clean Architecture والـ Entity Framework Core بالتفصيل.",
        eventDate: "2026-09-02T10:00",
        location: "Online (Zoom)",
        maxCapacity: 50,
        isFree: true,
        price: 0,
        currentRegistrations: 0,
        isFull: false,
        bookedSeats: [],
        registrations: []
    }
];


function promptAdminLogin() {
    const password = prompt("Enter Admin Secret Key:");
    if (password === "admin123") {
        isAdminLoggedIn = true;
        localStorage.setItem('isAdmin', 'true');
        applyAdminUI();
        alert("Logged in as Admin! You can now manage events.");
    } else {
        alert("Invalid Secret Key!");
    }
}

function checkAdminStatus() {
    const status = localStorage.getItem('isAdmin');
    if (status === 'true') {
        isAdminLoggedIn = true;
        applyAdminUI();
    }
}

function applyAdminUI() {
    if (isAdminLoggedIn) {
        document.getElementById('adminPanel').classList.remove('hidden');
        document.getElementById('adminLoginBtn').classList.add('hidden');
        document.getElementById('adminLogoutBtn').classList.remove('hidden');
    } else {
        document.getElementById('adminPanel').classList.add('hidden');
        document.getElementById('adminLoginBtn').classList.remove('hidden');
        document.getElementById('adminLogoutBtn').classList.add('hidden');
    }
    renderEvents(allEventsList);
}

function logoutAdmin() {
    isAdminLoggedIn = false;
    localStorage.removeItem('isAdmin');
    cancelEditMode();
    applyAdminUI();
}

function togglePriceInput(isFree) {
    const priceWrapper = document.getElementById('priceWrapper');
    const priceInput = document.getElementById('price');
    if (isFree) {
        priceWrapper.classList.add('opacity-40', 'pointer-events-none');
        priceInput.value = "0";
        priceInput.required = false;
    } else {
        priceWrapper.classList.remove('opacity-40', 'pointer-events-none');
        priceInput.required = true;
    }
}


function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    const icon = document.getElementById('themeIcon');
    if (savedTheme === 'light') {
        document.documentElement.classList.remove('dark');
        document.body.className = "light-theme-bg min-h-screen transition-colors duration-300";
        if (icon) icon.className = 'bi bi-sun-fill text-yellow-500';
    } else {
        document.documentElement.classList.add('dark');
        document.body.className = "bg-slate-950 text-slate-100 min-h-screen transition-colors duration-300";
        if (icon) icon.className = 'bi bi-moon-stars-fill';
    }
}

function toggleTheme() {
    const icon = document.getElementById('themeIcon');
    if (document.documentElement.classList.contains('dark')) {
        document.documentElement.classList.remove('dark');
        document.body.className = "light-theme-bg min-h-screen transition-colors duration-300";
        localStorage.setItem('theme', 'light');
        if (icon) icon.className = 'bi bi-sun-fill text-yellow-500';
    } else {
        document.documentElement.classList.add('dark');
        document.body.className = "bg-slate-950 text-slate-100 min-h-screen transition-colors duration-300";
        localStorage.setItem('theme', 'dark');
        if (icon) icon.className = 'bi bi-moon-stars-fill';
    }
}


document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    checkAdminStatus();
    loadEvents();

    document.getElementById('createEventForm').addEventListener('submit', handleEventSubmit);
    document.getElementById('registerForm').addEventListener('submit', registerUser);
});

function loadEvents() {
    const storedEvents = localStorage.getItem('events');
    if (storedEvents) {
        allEventsList = JSON.parse(storedEvents);
    } else {
        allEventsList = initialMockEvents;
        localStorage.setItem('events', JSON.stringify(allEventsList));
    }
    renderEvents(allEventsList);
}

function filterEvents() {
    const query = document.getElementById('eventSearchInput').value.toLowerCase();
    const filtered = allEventsList.filter(ev =>
        ev.title.toLowerCase().includes(query) ||
        ev.lecturerName.toLowerCase().includes(query) ||
        ev.location.toLowerCase().includes(query)
    );
    renderEvents(filtered);
}

function renderEvents(events) {
    const container = document.getElementById('eventsContainer');
    container.innerHTML = '';

    if (events.length === 0) {
        container.innerHTML = `
            <div class="col-span-full text-center py-12 text-slate-400">
                <i class="bi bi-calendar-x text-5xl mb-3 block"></i>No matching events found.
            </div>`;
        return;
    }

    events.forEach(ev => {
        const date = new Date(ev.eventDate).toLocaleDateString('en-US', {
            weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });

        const currentRegs = ev.currentRegistrations || 0;
        const isFull = currentRegs >= ev.maxCapacity;
        const badgeClass = isFull ? 'badge-full' : 'badge-seat';
        const badgeText = isFull ? 'Fully Booked' : `${ev.maxCapacity - currentRegs} Seats Left`;
        const bookedSeatsData = JSON.stringify(ev.bookedSeats || []);
        const priceTag = ev.isFree ? 'Free' : `${ev.price} EGP`;

        const card = document.createElement('div');
        card.className = 'glass-card p-6 flex flex-col justify-between';
        card.innerHTML = `
            <div>
                <div class="flex justify-between items-start mb-4">
                    <span class="text-xs px-3 py-1 rounded-full font-semibold ${badgeClass}">${badgeText}</span>
                    <div class="flex gap-2 ${isAdminLoggedIn ? '' : 'hidden'}">
                        <button onclick="startEditMode(${ev.id})" class="text-slate-400 hover:text-indigo-500 transition-all hover:scale-110" title="Edit Event">
                            <i class="bi bi-pencil-square text-lg"></i>
                        </button>
                        <button onclick="deleteEvent(${ev.id})" class="text-slate-400 hover:text-red-500 transition-all hover:scale-110" title="Delete">
                            <i class="bi bi-trash3-fill"></i>
                        </button>
                    </div>
                </div>
                
                <h3 class="text-xl font-bold mb-1 truncate">${ev.title}</h3>
                <p class="text-xs text-indigo-500 dark:text-[#0ea5e9] font-bold mb-3 flex items-center gap-1">
                    <i class="bi bi-person-badge-fill"></i> Speaker: ${ev.lecturerName || 'Not Specified'}
                </p>
                <p class="text-slate-600 dark:text-gray-400 text-sm mb-4 line-clamp-3">${ev.description}</p>
            </div>
            <div>
                <div class="space-y-2 text-xs text-slate-500 dark:text-gray-400 mb-5">
                    <div class="flex items-center gap-2"><i class="bi bi-calendar3 text-indigo-500"></i> ${date}</div>
                    <div class="flex items-center gap-2"><i class="bi bi-geo-alt-fill text-indigo-500"></i> ${ev.location}</div>
                    <div class="flex items-center gap-2 font-bold text-emerald-500"><i class="bi bi-tags-fill"></i> Price: ${priceTag}</div>
                </div>
                
                <button onclick='openRegisterModal(${ev.id}, "${ev.title.replace(/"/g, "&quot;")}", "${date}", "${priceTag}", "${ev.lecturerName}", ${ev.maxCapacity}, ${bookedSeatsData})' 
                    class="w-full py-2.5 rounded-lg font-bold text-center transition-all ${isFull ? 'bg-slate-200 text-slate-400 dark:bg-gray-800 dark:text-gray-600 cursor-not-allowed' : 'bg-indigo-500 text-white hover:bg-indigo-600 dark:bg-indigo-600/10 dark:text-[#0ea5e9] dark:hover:bg-[#0ea5e9] dark:hover:text-black hover:scale-[1.02] active:scale-[0.98]'}" 
                    ${isFull ? 'disabled' : ''}>
                    ${isFull ? 'Sold Out' : 'Book Seat'}
                </button>
            </div>
        `;
        container.appendChild(card);
    });
}

function startEditMode(eventId) {
    const event = allEventsList.find(e => e.id === eventId);
    if (!event) return;

    document.getElementById('editEventId').value = event.id;
    document.getElementById('title').value = event.title;
    document.getElementById('lecturerName').value = event.lecturerName || '';
    document.getElementById('description').value = event.description;
    document.getElementById('eventDate').value = event.eventDate;
    document.getElementById('location').value = event.location;
    document.getElementById('maxCapacity').value = event.maxCapacity;

    if (event.isFree) {
        document.querySelector('input[name="ticketType"][value="free"]').checked = true;
        togglePriceInput(true);
    } else {
        document.querySelector('input[name="ticketType"][value="paid"]').checked = true;
        togglePriceInput(false);
        document.getElementById('price').value = event.price;
    }

    document.getElementById('adminFormTitle').innerHTML = `<i class="bi bi-pencil-square"></i> Edit Event: ${event.title}`;
    document.getElementById('submitFormBtn').innerText = "Save Changes 💾";
    document.getElementById('cancelEditBtn').classList.remove('hidden');

    document.getElementById('adminPanel').scrollIntoView({ behavior: 'smooth' });
}

function cancelEditMode() {
    document.getElementById('createEventForm').reset();
    document.getElementById('editEventId').value = "";
    document.getElementById('adminFormTitle').innerHTML = `<i class="bi bi-plus-circle-fill"></i> Create Client Event`;
    document.getElementById('submitFormBtn').innerText = "Publish Corporate Event 🎉";
    document.getElementById('cancelEditBtn').classList.add('hidden');
    togglePriceInput(true);
}


function handleEventSubmit(e) {
    e.preventDefault();

    const editId = document.getElementById('editEventId').value;
    const isEdit = editId !== "";

    const isFree = document.querySelector('input[name="ticketType"]:checked').value === 'free';
    const title = document.getElementById('title').value;
    const lecturerName = document.getElementById('lecturerName').value;
    const description = document.getElementById('description').value;
    const eventDate = document.getElementById('eventDate').value;
    const location = document.getElementById('location').value;
    const maxCapacity = parseInt(document.getElementById('maxCapacity').value);
    const price = isFree ? 0 : parseFloat(document.getElementById('price').value || 0);

    if (isEdit) {
        const eventIndex = allEventsList.findIndex(ev => ev.id == editId);
        if (eventIndex > -1) {
            allEventsList[eventIndex].title = title;
            allEventsList[eventIndex].lecturerName = lecturerName;
            allEventsList[eventIndex].description = description;
            allEventsList[eventIndex].eventDate = eventDate;
            allEventsList[eventIndex].location = location;
            allEventsList[eventIndex].maxCapacity = maxCapacity;
            allEventsList[eventIndex].isFree = isFree;
            allEventsList[eventIndex].price = price;
        }
        alert('Event Updated Successfully! 🎉');
    } else {
        const newEvent = {
            id: Date.now(),
            title: title,
            lecturerName: lecturerName,
            description: description,
            eventDate: eventDate,
            location: location,
            maxCapacity: maxCapacity,
            isFree: isFree,
            price: price,
            currentRegistrations: 0,
            isFull: false,
            bookedSeats: [],
            registrations: [] 
        };
        allEventsList.push(newEvent);
        alert('Event Published Successfully! 🎉');
    }

    localStorage.setItem("events", JSON.stringify(allEventsList));
    cancelEditMode();
    loadEvents();
}


function openRegisterModal(id, title, dateDetails, priceText, lecturer, capacity, bookedSeats) {
    document.getElementById('registerEventId').value = id;
    document.getElementById('modalEventTitle').innerText = title;
    document.getElementById('modalEventDetails').innerText = `Date: ${dateDetails}`;
    document.getElementById('modalEventLecturer').innerText = `Presented by: ${lecturer || 'N/A'}`;
    document.getElementById('modalEventPrice').innerText = `Price: ${priceText}`;

    activeEventBookedSeats = bookedSeats;
    currentlySelectedSeat = null;
    document.getElementById('selectedSeatInput').value = '';

    clearValidationEffects();
    buildSeatMap(capacity);

    document.getElementById('registerModal').classList.remove('hidden');
}

function buildSeatMap(capacity) {
    const seatGrid = document.getElementById('seatGrid');
    seatGrid.innerHTML = '';

    const colsCount = 6;
    const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P'];

    for (let i = 0; i < capacity; i++) {
        const rowIndex = Math.floor(i / colsCount);
        const colIndex = (i % colsCount) + 1;
        const rowLetter = rows[rowIndex] || 'Z';
        const seatId = `${rowLetter}${colIndex}`;

        const seatButton = document.createElement('div');
        seatButton.innerText = seatId;

        const isOccupied = activeEventBookedSeats.includes(seatId);

        if (isOccupied) {
            seatButton.className = 'seat occupied';
            seatButton.title = 'Occupied';
        } else {
            seatButton.className = 'seat available';
            seatButton.title = `Seat ${seatId} is Available`;
            seatButton.addEventListener('click', () => selectSeat(seatButton, seatId));
        }

        seatGrid.appendChild(seatButton);
    }
}

function selectSeat(element, seatId) {
    const previousSelected = document.querySelector('.seat.selected');
    if (previousSelected) {
        previousSelected.classList.remove('selected');
        previousSelected.classList.add('available');
    }

    element.classList.remove('available');
    element.classList.add('selected');

    currentlySelectedSeat = seatId;
    document.getElementById('selectedSeatInput').value = seatId;
}


function clearValidationEffects() {
    const emailField = document.getElementById('email');
    const phoneField = document.getElementById('phone');

    emailField.classList.remove('input-error');
    phoneField.classList.remove('input-error');

    document.getElementById('emailError').classList.add('hidden');
    document.getElementById('phoneError').classList.add('hidden');
}

function validateBookingForm() {
    let isValid = true;

    const emailField = document.getElementById('email');
    const phoneField = document.getElementById('phone');

    const emailValue = emailField.value.trim();
    const phoneValue = phoneField.value.trim();

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailValue || !emailRegex.test(emailValue)) {
        emailField.classList.add('input-error');
        document.getElementById('emailError').classList.remove('hidden');
        isValid = false;
    } else {
        emailField.classList.remove('input-error');
        document.getElementById('emailError').classList.add('hidden');
    }

    const phoneRegex = /^01[0125][0-9]{8}$/;
    if (!phoneValue || !phoneRegex.test(phoneValue)) {
        phoneField.classList.add('input-error');
        document.getElementById('phoneError').classList.remove('hidden');
        isValid = false;
    } else {
        phoneField.classList.remove('input-error');
        document.getElementById('phoneError').classList.add('hidden');
    }

    return isValid;
}

function registerUser(e) {
    e.preventDefault();

    if (!validateBookingForm()) return;

    if (!currentlySelectedSeat) {
        alert('Please select your preferred seat on the map first!');
        return;
    }

    const eventId = parseInt(document.getElementById('registerEventId').value);
    const eventIndex = allEventsList.findIndex(ev => ev.id === eventId);

    if (eventIndex > -1) {
        const targetEvent = allEventsList[eventIndex];
        const userEmail = document.getElementById('email').value.trim();
        const userPhone = document.getElementById('phone').value.trim();
        const fullName = document.getElementById('fullName').value.trim();


        let conflictingEvent = null;

        for (const ev of allEventsList) {
     
            const hasReg = ev.registrations && ev.registrations.some(reg =>
                reg.email.toLowerCase() === userEmail.toLowerCase() || reg.phoneNumber === userPhone
            );

      
            if (hasReg && ev.eventDate === targetEvent.eventDate && ev.id !== targetEvent.id) {
                conflictingEvent = ev;
                break;
            }
        }

        if (conflictingEvent) {
            alert(`Booking Denied ⚠️\n\nYou are already registered with this email or phone for "${conflictingEvent.title}" which is scheduled at the exact same time!`);
            return;
        }

    
        if (targetEvent.bookedSeats.includes(currentlySelectedSeat)) {
            alert("Sorry, this seat has just been booked by another user. Please choose another seat.");
            buildSeatMap(targetEvent.maxCapacity);
            return;
        }

  
        const newRegistration = {
            fullName: fullName,
            email: userEmail,
            phoneNumber: userPhone,
            seatNumber: currentlySelectedSeat
        };

        if (!targetEvent.registrations) targetEvent.registrations = [];
        targetEvent.registrations.push(newRegistration);
        targetEvent.bookedSeats.push(currentlySelectedSeat);
        targetEvent.currentRegistrations = targetEvent.bookedSeats.length;

        if (targetEvent.currentRegistrations >= targetEvent.maxCapacity) {
            targetEvent.isFull = true;
        }

        localStorage.setItem("events", JSON.stringify(allEventsList));

        closeRegisterModal();

        const ticketCode = "EVT-" + Math.floor(100000 + Math.random() * 900000);
        document.getElementById('ticketEventName').innerText = targetEvent.title;
        document.getElementById('ticketEventDate').innerText = new Date(targetEvent.eventDate).toLocaleString();
        document.getElementById('ticketCode').innerText = `${ticketCode} (Seat: ${currentlySelectedSeat})`;

        let qrImg = document.getElementById('ticketQrImage');
        if (!qrImg) {
            qrImg = document.createElement('img');
            qrImg.id = 'ticketQrImage';
            qrImg.className = 'w-36 h-36 mx-auto my-3 border p-1 bg-white rounded-lg shadow-md';
            document.getElementById('ticketCode').before(qrImg);
        }
        qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(ticketCode + '-' + currentlySelectedSeat)}`;

        document.getElementById('ticketModal').classList.remove('hidden');
        loadEvents();
    }
}

function deleteEvent(id) {
    if (!confirm('Are you sure you want to delete this event?')) return;

    allEventsList = allEventsList.filter(ev => ev.id !== id);
    localStorage.setItem("events", JSON.stringify(allEventsList));
    loadEvents();
}

function closeRegisterModal() {
    document.getElementById('registerModal').classList.add('hidden');
    document.getElementById('registerForm').reset();
    clearValidationEffects();
}

function closeTicketModal() {
    document.getElementById('ticketModal').classList.add('hidden');
}
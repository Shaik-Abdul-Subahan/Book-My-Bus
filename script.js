const seatMap = document.getElementById('seatMap');
const formPopup = document.getElementById('formPopup');
const passengerForm = document.getElementById('passengerForm');
const ticketView = document.getElementById('ticketView');
const ticketContent = document.getElementById('ticketContent');
const busSelect = document.getElementById('busSelect');
const cancelForm = document.getElementById('cancelForm');
const closeTicket = document.getElementById('closeTicket');
const seatNumSpan = document.getElementById('seatNum');
const selectedSeatInput = document.getElementById('selectedSeat');

let currentBus = '';
const totalSeats = 33; // total passenger seats including last row of 5 seats

function getBusPrice() {
  return parseInt(busSelect.selectedOptions[0].dataset.price);
}
//render seats
function renderSeats() {
  if (!currentBus) {
    seatMap.innerHTML = '';
    return;
  }

  seatMap.innerHTML = '';
  const bookings = JSON.parse(localStorage.getItem(currentBus)) || {};

  // Driver seat
  const driverSeat = document.createElement('div');
  driverSeat.id = 'driverSeat';
  driverSeat.className = 'seat driver-seat';
  driverSeat.textContent = '👨‍✈️';
  driverSeat.style.gridColumn = '5';
  driverSeat.style.gridRow = '1';
  seatMap.appendChild(driverSeat);

  const normalColumnMap = [1, 2, 4, 5]; // columns with aisle at 3
  const totalSeats = 37; 

  for (let seatNo = 1; seatNo <= totalSeats; seatNo++) {
    const seat = document.createElement('div');
    seat.classList.add('seat');

    if (bookings[seatNo]) {
      seat.classList.add('booked');
      seat.title = "Booked – Click to View";
      seat.innerHTML = `B`;
      seat.addEventListener('click', () => showTicket(seatNo));
    } else {
      seat.classList.add('available');
      seat.innerHTML = `${seatNo}<div class="price-tag">₹${getBusPrice()}</div>`;
      seat.addEventListener('click', () => selectSeat(seatNo));
    }

    if (seatNo <= 4) {
      // New top row (row 2), 4 seats 2x2, no aisle logic needed here, just place in cols 1,2,4,5
      seat.style.gridRow = 2;
      seat.style.gridColumn = normalColumnMap[(seatNo - 1) % 4];
    } else if (seatNo <= 32) {
      // Existing rows 3 to 9 (7 rows), 4 seats each
      const zeroBasedIndex = seatNo - 5; // seat 5 is first of this group
      const row = Math.floor(zeroBasedIndex / 4) + 3; // rows 3 to 9
      const colIndex = zeroBasedIndex % 4;
      seat.style.gridRow = row;
      seat.style.gridColumn = normalColumnMap[colIndex];
    } else {
      // Last row (row 10) with 5 seats, columns 1 to 5
      const lastRowSeatIndex = seatNo - 33; // 0-based index for last row seats
      seat.style.gridRow = 10;
      seat.style.gridColumn = lastRowSeatIndex + 1;
    }

    seatMap.appendChild(seat);
  }
}

function selectSeat(seatNo) {
  seatNumSpan.textContent = seatNo;
  selectedSeatInput.value = seatNo;
  formPopup.style.display = 'block';
}

function showTicket(seatNo) {
  const bookings = JSON.parse(localStorage.getItem(currentBus)) || {};
  const data = bookings[seatNo];
  if (!data) return;

  ticketContent.innerHTML = `
    <h3>Seat ${seatNo} Ticket</h3>
    <p><strong>Name:</strong> ${data.name}</p>
    <p><strong>From:</strong> ${data.from}</p>
    <p><strong>To:</strong> ${data.to}</p>
    <p><strong>Date:</strong> ${data.date}</p>
    <p><strong>Age:</strong> ${data.age}</p>
    <p><strong>Gender:</strong> ${data.gender}</p>
    <p><strong>Bus:</strong> ${currentBus}</p>
    <p><strong>Price:</strong> ₹${data.price}</p>
    <button id="cancelBookingBtn">Cancel Booking</button>
  `;
  ticketView.style.display = 'block';

  document.getElementById('cancelBookingBtn').addEventListener('click', () => {
    cancelBooking(seatNo);
  });
}

function cancelBooking(seatNo) {
  const bookings = JSON.parse(localStorage.getItem(currentBus)) || {};
  if (bookings[seatNo]) {
    delete bookings[seatNo];
    localStorage.setItem(currentBus, JSON.stringify(bookings));
    ticketView.style.display = 'none';
    renderSeats();
  }
}

passengerForm.addEventListener('submit', e => {
  e.preventDefault();
  const seatNo = selectedSeatInput.value;
  const data = {
    name: document.getElementById('name').value.trim(),
    from: document.getElementById('from').value.trim(),
    to: document.getElementById('to').value.trim(),
    date: document.getElementById('date').value,
    age: document.getElementById('age').value,
    gender: document.getElementById('gender').value,
    price: getBusPrice()
  };

  const bookings = JSON.parse(localStorage.getItem(currentBus)) || {};
  bookings[seatNo] = data;
  localStorage.setItem(currentBus, JSON.stringify(bookings));

  formPopup.style.display = 'none';
  passengerForm.reset();
  renderSeats();
});

cancelForm.addEventListener('click', () => {
  formPopup.style.display = 'none';
  passengerForm.reset();
});

closeTicket.addEventListener('click', () => {
  ticketView.style.display = 'none';
});

busSelect.addEventListener('change', () => {
  currentBus = busSelect.value;
  renderSeats();
});

window.onload = () => {
  renderSeats();
};

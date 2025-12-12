const API_BASE_URL = 'http://localhost:3000/api'; 

const WORKING_START_TIME = '10:00'; 
const LATEST_BOOKING_TIME = '22:00'; 
const CAFE_CLOSE_TIME = '23:00'; 

document.addEventListener('DOMContentLoaded', () => {
    const bookingForm = document.getElementById('bookingForm');
    if (bookingForm) {
        bookingForm.addEventListener('submit', handleBooking);
    }
});

async function handleBooking(e) {
    e.preventDefault();

    const clientName = document.getElementById('clientName').value.trim();
    const tableNumber = parseInt(document.getElementById('tableNumber').value);
    const timeSlot = document.getElementById('timeSlot').value; 

    if (!clientName || isNaN(tableNumber) || !timeSlot) {
        alert('Пожалуйста, заполните все поля формы');
        return;
    }

    if (timeSlot < WORKING_START_TIME || timeSlot > LATEST_BOOKING_TIME) {
        alert(
            `Бронирование возможно только с ${WORKING_START_TIME} до ${LATEST_BOOKING_TIME}. Кафе работает до ${CAFE_CLOSE_TIME}.`
        );
        return;
    }
    
    const reservationData = { clientName, tableNumber, timeSlot };

    try {
        const response = await fetch(`${API_BASE_URL}/reserve`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(reservationData),
        });

        const result = await response.json();
        
        if (response.ok) {
            alert(`${result.message}`);
            document.getElementById('bookingForm').reset();
        } else {
            alert(`Ошибка бронирования: ${result.message}`);
        }

    } catch (error) {
        console.error('Ошибка при отправке бронирования', error);
    }
}
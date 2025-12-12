const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path'); 

const app = express();
const PORT = 3000;

const MONGO_URI = 'mongodb://localhost:27017/MyCafeDB';

mongoose.connect(MONGO_URI)
    .then(() => console.log('MongoDB успешно подключен!'))
    .catch(err => console.error('Ошибка подключения к MongoDB:', err));
const reservationSchema = new mongoose.Schema({
    clientName: { type: String, required: true },
    tableNumber: { type: Number, required: true, min: 1, max: 8 },
    timeSlot: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

const Reservation = mongoose.model('broni', reservationSchema);

app.use(cors());
app.use(express.json());

app.use(express.static(__dirname)); 

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.post('/api/reserve', async (req, res) => {
    const { clientName, tableNumber, timeSlot } = req.body;

    try {

        const activeReservation = await Reservation.findOne({ tableNumber });
        
        if (activeReservation) {

             return res.status(400).json({ success: false, message: `Стол №${tableNumber} уже занят.` });
        }


        const newReservation = new Reservation({ clientName, tableNumber, timeSlot });
        await newReservation.save();
        res.status(201).json({ success: true, message: `Стол №${tableNumber} успешно забронирован.` });

    } catch (error) {
        console.error('Ошибка при записи бронирования в БД:', error);
        res.status(500).json({ success: false, message: 'Ошибка при записи бронирования в БД.' });
    }
});

app.get('/api/tables', async (req, res) => {
    try {
        const reservations = await Reservation.find({}, { tableNumber: 1, _id: 0 });

        const occupiedNumbers = reservations.map(r => r.tableNumber);

        const tablesStatus = [];
        for (let i = 1; i <= 8; i++) {
            tablesStatus.push({
                number: i,
                status: occupiedNumbers.includes(i) ? 'Занят' : 'Свободен'
            });
        }
        
        res.json(tablesStatus);
    } catch (error) {
        console.error('Ошибка получения статуса столов из БД:', error);
        res.status(500).json({ message: 'Ошибка получения статуса столов из БД.' });
    }
});

app.listen(PORT, () => {
    console.log(`Сервер API запущен на http://localhost:${PORT}`);
    console.log(`Для просмотра сайта откройте: http://localhost:${PORT}`);
});
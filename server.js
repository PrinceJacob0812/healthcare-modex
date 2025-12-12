require('dotenv').config();
const express = require('express');
const db = require('./src/config/db');
const cors = require('cors'); // <--- THIS WAS MISSING

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(cors()); // <--- THIS WAS MISSING. IT FIXES THE NETWORK ERROR.

// --- 1. REGISTER ---
app.post('/register', async (req, res) => {
    try {
        const { name, email, password, role, specialization } = req.body;
        const userCheck = await db.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userCheck.rows.length > 0) return res.status(400).json({ message: 'User already exists!' });

        const newUser = await db.query(
            'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role',
            [name, email, password, role || 'patient']
        );

        if (role === 'doctor') {
            await db.query('INSERT INTO doctors (user_id, specialization) VALUES ($1, $2)', [newUser.rows[0].id, specialization || 'General']);
        }
        res.status(201).json({ message: 'User registered!', user: newUser.rows[0] });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// --- 2. LOGIN ---
app.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await db.query('SELECT * FROM users WHERE email = $1', [email]);
        
        if (user.rows.length === 0) return res.status(400).json({ message: 'User not found' });
        
        if (password !== user.rows[0].password) {
            return res.status(400).json({ message: 'Invalid Credentials' });
        }

        res.json({ user: { id: user.rows[0].id, name: user.rows[0].name, role: user.rows[0].role } });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// --- 3. GET DOCTORS ---
app.get('/doctors', async (req, res) => {
    try {
        const doctors = await db.query('SELECT doctors.id as doctor_id, users.name, doctors.specialization FROM doctors JOIN users ON doctors.user_id = users.id');
        res.json(doctors.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// --- 4. BOOK APPOINTMENT ---
app.post('/appointments', async (req, res) => {
    try {
        const { patient_id, doctor_id, date } = req.body;
        await db.query('INSERT INTO appointments (patient_id, doctor_id, appointment_date) VALUES ($1, $2, $3)', [patient_id, doctor_id, date]);
        res.json({ message: 'Appointment booked!' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
// --- 5. GET USER APPOINTMENTS ---
app.get('/my-appointments/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const appointments = await db.query(
            `SELECT a.id, a.appointment_date, d.specialization, u.name as doctor_name 
             FROM appointments a 
             JOIN doctors d ON a.doctor_id = d.id 
             JOIN users u ON d.user_id = u.id 
             WHERE a.patient_id = $1`,
            [id]
        );
        res.json(appointments.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});
// ================================
// IMPORTS
// ================================
const { Client } = require('pg');
const express = require('express');
const cors = require('cors');

const app = express();

// ================================
// MIDDLEWARE
// ================================
app.use(express.json());
app.use(cors());

// ================================
// DATABASE CONNECTION
// ================================
const con = new Client({
    user: 'postgres',
    host: 'localhost',
    port: 5432,
    password: 'Shabnam1972',
    database: 'bookify'
});

con.connect()
    .then(() => console.log('Connected to database'))
    .catch(err => console.log(err));

/* =========================================================
   SERVICES APIs
========================================================= */

// CREATE SERVICE
app.post('/services', (req, res) => {
    const { title, description, price, duration } = req.body;

    const query = `
        INSERT INTO services (title, description, price, duration)
        VALUES ($1, $2, $3, $4)
    `;

    con.query(query, [title, description, price, duration], (err) => {
        if (err) return res.status(500).json({ message: 'Error creating service' });

        res.json({ message: 'Service created' });
    });
});

// GET ALL SERVICES
app.get('/services', (req, res) => {
    con.query(`SELECT * FROM services`, (err, result) => {
        if (err) return res.status(500).json({ message: 'Error fetching services' });

        res.json(result.rows);
    });
});

// GET SERVICE BY ID
app.get('/services/:id', (req, res) => {
    const id = req.params.id;

    con.query(`SELECT * FROM services WHERE id = $1`, [id], (err, result) => {
        if (err) return res.status(500).json({ message: 'Error fetching service' });

        res.json(result.rows[0]);
    });
});

// UPDATE SERVICE
app.put('/services/:id', (req, res) => {
    const id = req.params.id;
    const { title, description, price, duration } = req.body;

    const query = `
        UPDATE services 
        SET title=$1, description=$2, price=$3, duration=$4 
        WHERE id=$5
    `;

    con.query(query, [title, description, price, duration, id], (err) => {
        if (err) return res.status(500).json({ message: 'Error updating service' });

        res.json({ message: 'Service updated' });
    });
});

// DELETE SERVICE
app.delete('/services/:id', (req, res) => {
    const id = req.params.id;

    con.query(`DELETE FROM services WHERE id = $1`, [id], (err) => {
        if (err) return res.status(500).json({ message: 'Error deleting service' });

        res.json({ message: 'Service deleted' });
    });
});

/* =========================================================
   AUTH APIs (NEW)
========================================================= */

// SIGNUP
app.post('/signup', (req, res) => {
    const { name, email, password } = req.body;

    const query = `
        INSERT INTO users (name, email, password)
        VALUES ($1, $2, $3)
        RETURNING id, name, email
    `;

    con.query(query, [name, email, password], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ message: 'Error creating user' });
        }

        res.json({
            message: 'Signup successful',
            user: result.rows[0]
        });
    });
});

// LOGIN
app.post('/login', (req, res) => {
    const { email, password } = req.body;

    const query = `
        SELECT id, name, email 
        FROM users 
        WHERE email = $1 AND password = $2
    `;

    con.query(query, [email, password], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ message: 'Error logging in' });
        }

        if (result.rows.length === 0) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        res.json({
            message: 'Login successful',
            user: result.rows[0]
        });
    });
});

/* =========================================================
   BOOKINGS APIs
========================================================= */

// CREATE BOOKING
app.post('/bookings', (req, res) => {
    const { user_id, service_id, booking_date, booking_time, status } = req.body;

    const query = `
        INSERT INTO bookings (user_id, service_id, booking_date, booking_time, status)
        VALUES ($1, $2, $3, $4, $5)
    `;

    con.query(query, [user_id, service_id, booking_date, booking_time, status], (err) => {
        if (err) return res.status(500).json({ message: 'Error creating booking' });

        res.json({ message: 'Booking created' });
    });
});

// GET ALL BOOKINGS
app.get('/bookings', (req, res) => {
    con.query(`SELECT * FROM bookings`, (err, result) => {
        if (err) return res.status(500).json({ message: 'Error fetching bookings' });

        res.json(result.rows);
    });
});

// GET BOOKINGS BY USER
app.get('/bookings/user/:user_id', (req, res) => {
    const user_id = req.params.user_id;

    con.query(`SELECT * FROM bookings WHERE user_id = $1`, [user_id], (err, result) => {
        if (err) return res.status(500).json({ message: 'Error fetching user bookings' });

        res.json(result.rows);
    });
});

// UPDATE BOOKING STATUS
app.put('/bookings/:id', (req, res) => {
    const id = req.params.id;
    const { status } = req.body;

    con.query(`UPDATE bookings SET status = $1 WHERE id = $2`, [status, id], (err) => {
        if (err) return res.status(500).json({ message: 'Error updating booking' });

        res.json({ message: 'Booking updated' });
    });
});

// DELETE BOOKING
app.delete('/bookings/:id', (req, res) => {
    const id = req.params.id;

    con.query(`DELETE FROM bookings WHERE id = $1`, [id], (err) => {
        if (err) return res.status(500).json({ message: 'Error deleting booking' });

        res.json({ message: 'Booking deleted' });
    });
});

/* =========================================================
   START SERVER
========================================================= */

app.listen(3000, () => {
    console.log('Server running on port 3000');
});
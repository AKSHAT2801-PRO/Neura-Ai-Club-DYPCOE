
const db = require('../config/db');

// Get all events with dynamically calculated status
const getAllEvents = (req, res) => {

    const sql = "SELECT * FROM events ORDER BY start_date ASC";

    db.query(sql, (err, results) => {

        if (err) {
            return res.status(500).json({
                message: "Error fetching events",
                error: err.message
            });
        }

        // Get today's date in Indian time (YYYY-MM-DD)
        const today = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Asia/Kolkata'
        }).format(new Date());

        const eventsWithStatus = results.map((event) => {

            let status;

            if (today < event.start_date) {
                status = "upcoming";
            }
            else if (today > event.end_date) {
                status = "past";
            }
            else {
                status = "ongoing";
            }

            return {
                ...event,
                status: status
            };
        });

        res.status(200).json(eventsWithStatus);
    });
};


// Add a new event
const createEvent = (req, res) => {

    const {
        title,
        start_date,
        end_date,
        time,
        venue,
        description,
        link
    } = req.body;

    if (!title || !start_date || !end_date) {
        return res.status(400).json({
            message: "Title, start date and end date are required"
        });
    }

    const sql = `
        INSERT INTO events
        (title, start_date, end_date, time, venue, description, link)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
        title,
        start_date,
        end_date,
        time || null,
        venue || null,
        description || null,
        link || null
    ];

    db.query(sql, values, (err, result) => {

        if (err) {
            return res.status(500).json({
                message: "Error creating event",
                error: err.message
            });
        }

        res.status(201).json({
            message: "Event created successfully!",
            eventId: result.insertId
        });
    });
};


module.exports = {
    getAllEvents,
    createEvent
};

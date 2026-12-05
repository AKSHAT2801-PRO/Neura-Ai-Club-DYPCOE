
const db = require('../config/db');

// Get all events

const getAllEvents = (req, res) => {

    const sql = "SELECT * FROM events ORDER BY start_date ASC";

    db.query(sql, (err, results) => {

        if (err) {
            return res.status(500).json({
                message: "Error fetching events"
            });
        }

        const today = new Date();

        today.setHours(0, 0, 0, 0);

        const eventsWithStatus = results.map((event) => {

            const startDate = new Date(event.start_date);
            const endDate = new Date(event.end_date);

            startDate.setHours(0, 0, 0, 0);
            endDate.setHours(0, 0, 0, 0);

            let status;

            if (today < startDate) {
                status = "upcoming";
            }
            else if (today > endDate) {
                status = "past";
            }
            else {
                status = "ongoing";
            }

            return {
                ...event,
                status
            };

        });

        res.status(200).json(eventsWithStatus);

    });
};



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

    const sql = `
        INSERT INTO events
        (title, start_date, end_date, time, venue, description, link)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
        title,
        start_date,
        end_date,
        time,
        venue,
        description,
        link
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




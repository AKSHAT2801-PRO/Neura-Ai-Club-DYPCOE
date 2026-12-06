
require('dotenv').config();

const express = require('express');
const cors = require('cors');

// Database connection
require('./config/db');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Event routes
const eventRoutes = require('./routes/eventRoutes');

app.use('/api/events', eventRoutes);

// Test route
app.get('/', (req, res) => {
    res.send("Neura AI Club Backend is running!");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

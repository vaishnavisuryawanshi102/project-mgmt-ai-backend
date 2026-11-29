
const express = require('express');
require('dotenv').config();

const cors = require('cors');
const { connectDB } = require('./config/db');

const app = express();
const port = process.env.PORT || 7007;

// Middleware
app.use(express.json());
app.use(cors());

// Database connection
connectDB();

// Routes
app.use('/user', require('./routes/userRoute'));

// Default route
app.get('/', (req, res) => {
    res.send('Hello World');
});

// Start server
app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
});

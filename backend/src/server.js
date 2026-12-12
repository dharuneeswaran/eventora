const dotenv = require('dotenv');
const path = require('path');

// Load environment variables first
dotenv.config({
    path: path.join(__dirname, '..', '.env')
});

const express = require('express');
const http = require('http');
const cors = require('cors');

const connectDB = require('./config/db');
const errorMiddleware = require('./middleware/errorMiddleware');

const app = express();
const httpServer = http.createServer(app);

// Socket.IO
const io = require('./sockets/socket')(httpServer);
app.set('io', io);

// CORS configuration
const configuredOrigins = (
    process.env.CLIENT_ORIGIN ||
    'http://localhost:5173,http://127.0.0.1:5173'
)
    .split(',')
    .map(origin => origin.trim().replace(/\/$/, ''))
    .filter(Boolean);

app.use(cors({
    origin: configuredOrigins,
    credentials: true
}));

app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
    res.status(200).json({
        message: 'PulseWorks AI Backend is Running',
        status: 'success'
    });
});

// API routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/events', require('./routes/events'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/workspaces', require('./routes/workspaceRoutes'));

// Not found handler
app.use((req, res) => {
    res.status(404).json({
        message: 'API route not found'
    });
});

// Error handler
app.use(errorMiddleware);

// Start application after MongoDB connection
const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is missing in environment variables')
        }

        await connectDB();

        httpServer.listen(PORT, () => {
            console.log(`PulseWorks AI server running on port ${PORT}`);
        });

    } catch (error) {
        console.error('Application startup failed:', error.message);
        process.exit(1);
    }
}

startServer();

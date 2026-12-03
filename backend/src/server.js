const express = require('express')
const cors = require('cors')
const dotenv = require('dotenv')
const path = require('path')

const connectDB = require('./config/db')
const errorMiddleware = require('./middleware/errorMiddleware')

// Load environment variables
dotenv.config({
    path: path.join(__dirname, '..', '.env')
})

const app = express()

// Middleware
app.use(cors())
app.use(express.json())

// Database connection
connectDB()

// Test API
app.get('/api/health', (req, res) => {
    res.json({
        message: 'Eventora Backend is Running'
    })
})

// Routes
app.use('/api/auth', require('./routes/auth'))
app.use('/api/events', require('./routes/events'))
app.use('/api/bookings', require('./routes/bookings'))
app.use('/api/admin', require('./routes/admin'))

// Not found route
app.use((req, res) => {
    res.status(404).json({
        message: 'API route not found'
    })
})

// Error handler
app.use(errorMiddleware)

// Start server
const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
    console.log(`Eventora server running on port ${PORT}`)
})
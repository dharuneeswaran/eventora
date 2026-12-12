const express = require('express')
const request = require('supertest')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

jest.mock('../models/User', () => ({
    create: jest.fn(),
    findOne: jest.fn()
}))

const User = require('../models/User')
const authRoutes = require('./auth')

const app = express()
app.use(express.json())
app.use('/api/auth', authRoutes)
app.use((error, req, res, next) => {
    res.status(500).json({ message: error.message })
})

const originalJwtSecret = process.env.JWT_SECRET

beforeAll(() => {
    process.env.JWT_SECRET = 'test-jwt-secret'
})

afterAll(() => {
    if (originalJwtSecret === undefined) {
        delete process.env.JWT_SECRET
    } else {
        process.env.JWT_SECRET = originalJwtSecret
    }
})

beforeEach(() => {
    jest.clearAllMocks()
})

describe('authentication routes', () => {
    test('registers a normalized user without returning the password', async () => {
        User.create.mockImplementation(async ({ name, email, password }) => ({
            _id: 'user-1',
            name,
            email,
            password,
            role: 'user'
        }))

        const response = await request(app)
            .post('/api/auth/register')
            .send({
                name: '  Taylor User  ',
                email: ' Taylor@Example.com ',
                password: 'secure-password',
                confirmPassword: 'secure-password'
            })

        expect(response.status).toBe(201)
        expect(response.body.user).toEqual({
            id: 'user-1',
            name: 'Taylor User',
            email: 'taylor@example.com',
            role: 'user'
        })
        expect(response.body.user.password).toBeUndefined()

        const createdUser = User.create.mock.calls[0][0]
        expect(createdUser.name).toBe('Taylor User')
        expect(createdUser.email).toBe('taylor@example.com')
        expect(await bcrypt.compare('secure-password', createdUser.password)).toBe(true)
    })

    test('rejects invalid registration data before creating a user', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Ta',
                email: 'not-an-email',
                password: '123'
            })

        expect(response.status).toBe(400)
        expect(User.create).not.toHaveBeenCalled()
    })

    test('returns a conflict when the email is already registered', async () => {
        User.create.mockRejectedValue({ code: 11000 })

        const response = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Taylor User',
                email: 'taylor@example.com',
                password: 'secure-password'
            })

        expect(response.status).toBe(409)
        expect(response.body.message).toBe('Email already registered')
    })

    test('logs in with a case-insensitive email and returns a verifiable token', async () => {
        const password = 'secure-password'
        User.findOne.mockResolvedValue({
            _id: 'user-1',
            name: 'Taylor User',
            email: 'taylor@example.com',
            password: await bcrypt.hash(password, 10),
            role: 'user'
        })

        const response = await request(app)
            .post('/api/auth/login')
            .send({ email: ' Taylor@Example.com ', password })

        expect(response.status).toBe(200)
        expect(User.findOne).toHaveBeenCalledWith({ email: 'taylor@example.com' })
        expect(jwt.verify(response.body.token, process.env.JWT_SECRET)).toMatchObject({
            id: 'user-1',
            role: 'user'
        })
        expect(response.body.user.password).toBeUndefined()
    })

    test('rejects an incorrect password', async () => {
        User.findOne.mockResolvedValue({
            _id: 'user-1',
            password: await bcrypt.hash('correct-password', 10)
        })

        const response = await request(app)
            .post('/api/auth/login')
            .send({ email: 'taylor@example.com', password: 'incorrect-password' })

        expect(response.status).toBe(401)
        expect(response.body.message).toBe('Invalid email or password')
    })
})

const User = require('../models/User')
const bcrypt = require('bcryptjs')
const generateToken = require('../utils/generateToken')

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const registerUser = async (req, res, next) => {
    try {
        const { name, email, password } = req.body || {}
        const normalizedName = typeof name === 'string' ? name.trim() : ''
        const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''

        if (!normalizedName || !normalizedEmail || typeof password !== 'string') {
            return res.status(400).json({
                message: 'Please fill all required fields'
            })
        }

        if (normalizedName.length < 3) {
            return res.status(400).json({
                message: 'Name must contain at least 3 characters'
            })
        }

        if (!emailPattern.test(normalizedEmail)) {
            return res.status(400).json({
                message: 'Enter a valid email'
            })
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: 'Password must contain at least 6 characters'
            })
        }

        const hashedPassword = await bcrypt.hash(password, 10)
        const user = await User.create({
            name: normalizedName,
            email: normalizedEmail,
            password: hashedPassword
        })

        return res.status(201).json({
            message: 'Registration successful',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        })
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: 'Email already registered'
            })
        }

        return next(error)
    }
}

const loginUser = async (req, res, next) => {
    try {
        const { email, password } = req.body || {}
        const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''

        if (!normalizedEmail || typeof password !== 'string' || !password) {
            return res.status(400).json({
                message: 'Email and password are required'
            })
        }

        const user = await User.findOne({ email: normalizedEmail })
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({
                message: 'Invalid email or password'
            })
        }

        return res.status(200).json({
            message: 'Login successful',
            token: generateToken(user),
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        })
    } catch (error) {
        return next(error)
    }
}

module.exports = {
    registerUser,
    loginUser
}

const User = require('../models/User')
const bcrypt = require('bcryptjs')
const generateToken = require('../utils/generateToken')

const registerUser = (req, res, next) => {
    const { name, email, password } = req.body

    if (!name || !email || !password) {
        return res.status(400).json({
            message: 'Please fill all required fields'
        })
    }

    User.findOne({ email: email.toLowerCase() })
        .then((existingUser) => {
            if (existingUser) {
                return res.status(409).json({
                    message: 'Email already registered'
                })
            }

            return bcrypt.hash(password, 10)
        })
        .then((hashedPassword) => {
            if (!hashedPassword) return null

            return User.create({
                name,
                email: email.toLowerCase(),
                password: hashedPassword
            })
        })
        .then((user) => {
            if (!user) return

            res.status(201).json({
                message: 'Registration successful',
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                }
            })
        })
        .catch(next)
}

const loginUser = (req, res, next) => {
    const { email, password } = req.body

    if (!email || !password) {
        return res.status(400).json({
            message: 'Email and password are required'
        })
    }

    User.findOne({ email: email.toLowerCase() })
        .then((user) => {
            if (!user) {
                return res.status(401).json({
                    message: 'Invalid email or password'
                })
            }

            return bcrypt.compare(password, user.password)
                .then((isMatch) => {
                    if (!isMatch) {
                        return res.status(401).json({
                            message: 'Invalid email or password'
                        })
                    }

                    res.json({
                        message: 'Login successful',
                        token: generateToken(user),
                        user: {
                            id: user._id,
                            name: user.name,
                            email: user.email,
                            role: user.role
                        }
                    })
                })
        })
        .catch(next)
}

module.exports = {
    registerUser,
    loginUser
}
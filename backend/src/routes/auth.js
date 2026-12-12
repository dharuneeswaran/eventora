
const express = require('express');
const router = express.Router();

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = require('../models/User');

// REGISTER
router.post('/register', (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      message: 'All fields are required'
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      message: 'Password must contain at least 6 characters'
    });
  }

  bcrypt.hash(password, 10)
    .then(hashedPassword => {
      const newUser = new User({
        name,
        email,
        password: hashedPassword
      });

      return newUser.save();
    })
    .then(user => {
      res.status(201).json({
        message: 'Registration successful',
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    })
    .catch(error => {
      if (error.code === 11000) {
        return res.status(409).json({
          message: 'Email already registered'
        });
      }

      res.status(500).json({
        message: error.message
      });
    });
});

// LOGIN
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: 'Email and password are required'
    });
  }

  User.findOne({ email: email.toLowerCase() })
    .then(user => {
      if (!user) {
        return res.status(401).json({
          message: 'Invalid email or password'
        });
      }

      return bcrypt.compare(password, user.password)
        .then(isMatch => {
          if (!isMatch) {
            return res.status(401).json({
              message: 'Invalid email or password'
            });
          }

          const token = jwt.sign(
            {
              id: user._id,
              role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
          );

          res.status(200).json({
            message: 'Login successful',
            token,
            user: {
              id: user._id,
              name: user.name,
              email: user.email,
              role: user.role
            }
          });
        });
    })
    .catch(error => {
      res.status(500).json({
        message: error.message
      });
    });
});

module.exports = router;

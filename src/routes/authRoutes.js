const express = require('express');
const router = express.Router();
const { signup, signin, getProfile } = require('../controllers/authController');
const { validateSignup, validateSignin } = require('../middleware/validationMiddleware');
const { authenticateToken } = require('../middleware/authMiddleware');

// Public routes
router.post('/signup', validateSignup, signup);
router.post('/signin', validateSignin, signin);

// Protected routes (require authentication)
router.get('/profile', authenticateToken, getProfile);

module.exports = router;
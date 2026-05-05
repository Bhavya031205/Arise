const express = require('express');
const router = express.Router();
const { register, login, refresh, registerValidation } = require('../controllers/authController');
const { authLimiter } = require('../middleware/error');

router.post('/register', authLimiter, registerValidation, register);
router.post('/login', authLimiter, login);
router.post('/refresh', refresh);

module.exports = router;
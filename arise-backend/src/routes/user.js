const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { getProfile, updateProfile, completeOnboarding, getRank, addXp, updateProfileValidation } = require('../controllers/userController');

router.use(authenticate);

router.get('/profile', getProfile);
router.put('/profile', updateProfileValidation, updateProfile);
router.post('/onboarding', completeOnboarding);
router.get('/rank', getRank);
router.post('/xp', addXp);

module.exports = router;
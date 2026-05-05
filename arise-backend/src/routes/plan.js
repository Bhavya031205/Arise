const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { getWorkoutPlan, getDietPlan } = require('../controllers/planController');

router.use(authenticate);

router.get('/workout', getWorkoutPlan);
router.get('/diet', getDietPlan);

module.exports = router;
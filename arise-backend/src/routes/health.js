const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { logHealth, getHealthStats, logWeight, logWater, logSleep } = require('../controllers/healthController');

router.use(authenticate);

router.post('/log', logHealth);
router.get('/stats', getHealthStats);
router.post('/weight', logWeight);
router.post('/water', logWater);
router.post('/sleep', logSleep);

module.exports = router;
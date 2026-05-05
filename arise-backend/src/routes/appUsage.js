const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { reportAppUsage, getAppUsageStats } = require('../controllers/appUsageController');

router.use(authenticate);

router.post('/report', reportAppUsage);
router.get('/stats', getAppUsageStats);

module.exports = router;
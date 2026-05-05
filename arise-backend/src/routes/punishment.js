const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { triggerPunishment, getActivePunishments, resolvePunishment } = require('../controllers/appUsageController');

router.use(authenticate);

router.post('/trigger', triggerPunishment);
router.get('/active', getActivePunishments);
router.post('/resolve/:id', resolvePunishment);

module.exports = router;
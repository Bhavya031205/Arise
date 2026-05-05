const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { startStudySession, completeStudySession, getStudyStats, getWeeklyStudyReport } = require('../controllers/studyController');

router.use(authenticate);

router.post('/session', startStudySession);
router.post('/session/:id/complete', completeStudySession);
router.get('/stats', getStudyStats);
router.get('/weekly', getWeeklyStudyReport);

module.exports = router;
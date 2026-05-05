const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { getDailyQuests, completeQuest, createCustomQuest } = require('../controllers/questController');

router.use(authenticate);

router.get('/daily', getDailyQuests);
router.post('/complete/:id', completeQuest);
router.post('/custom', createCustomQuest);

module.exports = router;
const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { chat, getConversationHistory, clearConversationHistory, getDailyBriefing } = require('../controllers/assistantController');

router.use(authenticate);

router.post('/chat', chat);
router.get('/history', getConversationHistory);
router.delete('/history', clearConversationHistory);
router.get('/briefing', getDailyBriefing);

module.exports = router;
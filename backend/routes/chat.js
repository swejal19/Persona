const express = require('express');
const router = express.Router();
const { handleChat } = require('../controllers/chatController');

// Async wrapper to catch errors
const asyncHandler = fn => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// POST /api/chat - Main chat endpoint
router.post('/chat', asyncHandler(handleChat));

// GET /api/personalities - Get available personality modes
router.get('/personalities', (req, res) => {
  res.json({
    personalities: [
      { id: 'friendly', label: 'Friendly Assistant', emoji: '😊', description: 'Warm, supportive, and encouraging' },
      { id: 'professional', label: 'Professional Mentor', emoji: '💼', description: 'Expert, precise, and structured' },
      { id: 'genz', label: 'Gen-Z Mode', emoji: '🔥', description: 'Casual, trendy, and fun vibes' }
    ]
  });
});

module.exports = router;

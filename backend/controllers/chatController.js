const { generateAIResponse, detectSentiment } = require('../services/aiService');

const MAX_CONTEXT_MESSAGES = 10;

async function handleChat(req, res) {
  const { message, history = [], personality = 'friendly' } = req.body;

  if (!message || typeof message !== 'string' || message.trim().length === 0) {
    return res.status(400).json({ error: 'Message is required and must be a non-empty string.' });
  }

  if (message.length > 2000) {
    return res.status(400).json({ error: 'Message is too long. Max 2000 characters.' });
  }

  const validPersonalities = ['friendly', 'professional', 'genz'];
  const selectedPersonality = validPersonalities.includes(personality) ? personality : 'friendly';

  // Build context window: take last N messages + new user message
  const contextMessages = [
    ...history.slice(-MAX_CONTEXT_MESSAGES),
    { role: 'user', content: message.trim() }
  ].map(msg => ({
    role: msg.role === 'user' ? 'user' : 'assistant',
    content: msg.content
  }));

  // Detect sentiment of user message
  const sentiment = detectSentiment(message);

  const startTime = Date.now();

  const aiResponse = await generateAIResponse(contextMessages, selectedPersonality);
  const responseTime = Date.now() - startTime;

  res.json({
    response: aiResponse,
    sentiment,
    personality: selectedPersonality,
    responseTime,
    timestamp: new Date().toISOString()
  });
}

module.exports = { handleChat };

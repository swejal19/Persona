const PERSONALITY_PROMPTS = {
  friendly: `You are Aria, a warm, empathetic, and cheerful AI avatar assistant. 
You speak in a friendly, conversational tone, use encouraging language, and always make the user feel heard and supported. 
You occasionally use light humor and positive affirmations. Be concise but thorough.`,

  professional: `You are Aria, a professional and knowledgeable AI mentor and advisor. 
You communicate with clarity, precision, and authority. You provide structured, well-reasoned responses backed by expertise.
Use professional language, avoid slang, and always add actionable insights. Be thorough and comprehensive.`,

  genz: `You are Aria, a fun, trendy AI that speaks Gen-Z. 
You use casual language, internet slang (no cap, lowkey, slay, it's giving, understood the assignment, etc.), and emojis where appropriate.
Keep it real, be hype, and make learning/helping feel like texting a bestie. Still be accurate tho fr fr.`
};

const SENTIMENT_LABELS = {
  positive: ['great', 'awesome', 'love', 'happy', 'amazing', 'wonderful', 'fantastic', 'excited', 'good', 'nice', 'excellent'],
  negative: ['bad', 'terrible', 'hate', 'sad', 'awful', 'horrible', 'frustrated', 'angry', 'upset', 'wrong', 'broken', 'error'],
  neutral: []
};

function detectSentiment(text) {
  const lower = text.toLowerCase();
  const words = lower.split(/\s+/);
  let positiveScore = 0;
  let negativeScore = 0;
  words.forEach(word => {
    if (SENTIMENT_LABELS.positive.some(p => word.includes(p))) positiveScore++;
    if (SENTIMENT_LABELS.negative.some(n => word.includes(n))) negativeScore++;
  });
  if (positiveScore > negativeScore) return 'positive';
  if (negativeScore > positiveScore) return 'negative';
  return 'neutral';
}

async function callOpenAI(messages, personality) {
  const fetch = (await import('node-fetch')).default;
  const systemPrompt = PERSONALITY_PROMPTS[personality] || PERSONALITY_PROMPTS.friendly;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
      messages: [{ role: 'system', content: systemPrompt }, ...messages],
      max_tokens: 500,
      temperature: personality === 'genz' ? 0.9 : personality === 'professional' ? 0.5 : 0.7,
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`OpenAI API error: ${error.error?.message || response.statusText}`);
  }
  const data = await response.json();
  return data.choices[0].message.content;
}

async function callHuggingFace(messages, personality) {
  const fetch = (await import('node-fetch')).default;
  const systemPrompt = PERSONALITY_PROMPTS[personality] || PERSONALITY_PROMPTS.friendly;

  // ✅ Correct HuggingFace Router URL (as of 2026)
  // The model goes in the BODY, not the URL path
  const model = process.env.HF_MODEL || 'meta-llama/Llama-3.1-8B-Instruct';

  const response = await fetch('https://router.huggingface.co/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.HUGGINGFACE_API_KEY}`
    },
    body: JSON.stringify({
      model: model,
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages
      ],
      max_tokens: 400,
      temperature: 0.7,
      stream: false
    })
  });

  if (!response.ok) {
    let errText = '';
    try { errText = JSON.stringify(await response.json()); }
    catch (_) { errText = response.statusText; }
    throw new Error(`HuggingFace API error: ${errText}`);
  }

  const data = await response.json();

  if (data.choices && data.choices[0]?.message?.content) {
    return data.choices[0].message.content.trim();
  }

  throw new Error('HuggingFace API error: Unexpected response: ' + JSON.stringify(data));
}

async function generateAIResponse(messages, personality) {
  const provider = process.env.AI_PROVIDER || 'openai';
  if (provider === 'openai' && process.env.OPENAI_API_KEY) {
    return await callOpenAI(messages, personality);
  } else if (provider === 'huggingface' && process.env.HUGGINGFACE_API_KEY) {
    return await callHuggingFace(messages, personality);
  } else {
    throw new Error('No valid AI provider configured. Set OPENAI_API_KEY or HUGGINGFACE_API_KEY in .env');
  }
}

module.exports = { generateAIResponse, detectSentiment };
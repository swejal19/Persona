function errorHandler(err, req, res, next) {
  console.error(`[Error] ${new Date().toISOString()} - ${err.message}`);
  console.error(err.stack);

  // AI API specific errors
  if (err.message?.includes('OpenAI API error')) {
    return res.status(502).json({
      error: 'AI service temporarily unavailable.',
      fallback: "I'm having trouble connecting to my brain right now. Please try again in a moment! 🔄",
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }

  if (err.message?.includes('HuggingFace API error')) {
    return res.status(502).json({
      error: 'AI service temporarily unavailable.',
      fallback: "My AI is taking a quick nap. Give me a moment and try again! 😴",
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }

  if (err.message?.includes('No valid AI provider')) {
    return res.status(500).json({
      error: 'Server misconfiguration.',
      fallback: 'The server is not properly configured. Please contact the administrator.',
      details: err.message
    });
  }

  // Generic error
  res.status(500).json({
    error: 'An unexpected error occurred.',
    fallback: "Something went wrong on my end. Please try again! 🙏",
    details: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
}

module.exports = errorHandler;

const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize the Gemini API client
// It will look for process.env.GEMINI_API_KEY
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('WARNING: GEMINI_API_KEY is not defined in environment variables. Gemini calls will fail.');
  }
  return new GoogleGenerativeAI(apiKey || 'DUMMY_KEY');
};

module.exports = { getGeminiClient };

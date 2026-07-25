import OpenAI from 'openai';

// A single shared client. Every AI feature file imports this instead of
// creating its own instance.
const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true, // required for a frontend-only project
});

export default openai;

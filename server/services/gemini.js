import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export async function generateText(prompt, systemContext = '') {
  try {
    // Use gemini-2.0-flash - it's fast, free, and widely available
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    const fullPrompt = systemContext ? `${systemContext}\n\n${prompt}` : prompt;
    const result = await model.generateContent(fullPrompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Gemini API Error:', error);
    console.error('Error details:', error.message);
    throw new Error('AI service unavailable: ' + error.message);
  }
}

export async function transcribeAudio(audioText) {
  // Simulated transcription - in production, use speech-to-text API
  return audioText;
}

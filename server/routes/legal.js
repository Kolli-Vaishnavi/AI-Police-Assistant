import express from 'express';
import { body } from 'express-validator';
import { generateText } from '../services/gemini.js';
import { validate } from '../middleware/validation.js';
import { wrapAsync } from '../middleware/errorHandler.js';

const router = express.Router();

router.post('/query',
  [
    body('question').trim().notEmpty().withMessage('Question is required'),
    body('history').optional().isArray().withMessage('History must be an array')
  ],
  validate,
  wrapAsync(async (req, res) => {
  const { question, history = [] } = req.body;
  
  const systemContext = `You are a legal assistant for Indian Police officers. Provide accurate information about IPC (Indian Penal Code) sections, CrPC procedures, and legal guidance. Be concise, professional, and cite specific sections when applicable. Focus on practical law enforcement scenarios.`;
  
  const conversationHistory = history.map(msg => 
    `${msg.role === 'user' ? 'Officer' : 'Assistant'}: ${msg.content}`
  ).join('\n');
  
  const prompt = conversationHistory 
    ? `${conversationHistory}\n\nOfficer: ${question}`
    : `Officer: ${question}`;
  
  const response = await generateText(prompt, systemContext);
  
  res.json({
    success: true,
    data: {
      response,
      timestamp: new Date().toISOString()
    }
  });
}));

export default router;

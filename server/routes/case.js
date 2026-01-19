import express from 'express';
import multer from 'multer';
import pdf from 'pdf-parse';
import fs from 'fs/promises';
import { generateText } from '../services/gemini.js';
import { AppError, wrapAsync } from '../middleware/errorHandler.js';

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

router.post('/summarize', upload.single('document'), wrapAsync(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('No file uploaded', 400));
  }

  let documentText = '';
  
  try {
    if (req.file.mimetype === 'application/pdf') {
      const dataBuffer = await fs.readFile(req.file.path);
      const pdfData = await pdf(dataBuffer);
      documentText = pdfData.text;
    } else {
      documentText = await fs.readFile(req.file.path, 'utf-8');
    }

    const systemContext = `You are an AI case analyst for Indian Police. Analyze the case document and provide:
1. Executive Summary (2-3 sentences)
2. Key Suspects (names and brief descriptions)
3. Timeline of Events (chronological order)
4. Important Evidence (list key pieces)
5. Recommended Actions

Format the response in clear sections.`;

    const prompt = `Analyze this case document:\n\n${documentText.substring(0, 10000)}`;
    
    const analysis = await generateText(prompt, systemContext);
    
    // Cleanup uploaded file
    await fs.unlink(req.file.path);
    
    res.json({
      success: true,
      data: {
        summary: analysis,
        documentName: req.file.originalname,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    // Cleanup file on error
    if (req.file) {
      try {
        await fs.unlink(req.file.path);
      } catch (e) {
        // Ignore cleanup errors
      }
    }
    throw error;
  }
}));

export default router;

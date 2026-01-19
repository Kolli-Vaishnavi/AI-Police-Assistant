import express from 'express';
import { body } from 'express-validator';
import { checkSpam } from '../controllers/spamController.js';
import { validate } from '../middleware/validation.js';

const router = express.Router();

router.post('/check',
  [
    body('emailText').trim().notEmpty().withMessage('Email text is required'),
    body('subject').optional().trim()
  ],
  validate,
  checkSpam
);

export default router;

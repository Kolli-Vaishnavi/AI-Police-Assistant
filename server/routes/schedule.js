import express from 'express';
import { body } from 'express-validator';
import { generateText } from '../services/gemini.js';
import { validate } from '../middleware/validation.js';
import { wrapAsync } from '../middleware/errorHandler.js';

const router = express.Router();

router.post('/generate',
  [
    body('officers').isArray().notEmpty().withMessage('Officers array is required'),
    body('holidays').optional().isArray(),
    body('workload').optional().isString(),
    body('startDate').isISO8601().withMessage('Valid start date is required'),
    body('duration').isInt({ min: 1, max: 365 }).withMessage('Duration must be between 1 and 365 days')
  ],
  validate,
  wrapAsync(async (req, res) => {
  const { officers, holidays, workload, startDate, duration } = req.body;
  
  const systemContext = `You are a duty scheduling AI for police departments. Generate an optimized duty roster that:
- Ensures fair distribution of shifts
- Respects holidays and rest days
- Balances workload across officers
- Follows labor laws (max hours, rest periods)
- Provides coverage for all shifts

Return the schedule in JSON format with this structure:
{
  "schedule": [
    {
      "date": "YYYY-MM-DD",
      "shifts": [
        { "officer": "name", "shift": "morning/evening/night", "hours": 8 }
      ]
    }
  ],
  "summary": "Brief summary of the schedule"
}`;

  const prompt = `Generate a ${duration}-day duty schedule starting from ${startDate} for:
- Officers: ${officers.join(', ')}
- Holidays: ${holidays.join(', ')}
- Workload level: ${workload}
- Shifts: Morning (6AM-2PM), Evening (2PM-10PM), Night (10PM-6AM)`;

  const response = await generateText(prompt, systemContext);
  
  // Parse JSON from response
  let scheduleData;
  try {
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    scheduleData = jsonMatch ? JSON.parse(jsonMatch[0]) : { schedule: [], summary: response };
  } catch {
    scheduleData = { schedule: [], summary: response };
  }
  
  res.json({
    success: true,
    data: {
      ...scheduleData,
      timestamp: new Date().toISOString()
    }
  });
}));

export default router;

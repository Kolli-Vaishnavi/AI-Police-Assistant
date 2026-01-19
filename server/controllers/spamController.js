import { generateText } from '../services/gemini.js';
import { AppError, wrapAsync } from '../middleware/errorHandler.js';

export const checkSpam = wrapAsync(async (req, res, next) => {
  const { emailText, subject = '' } = req.body;

  if (!emailText || emailText.trim().length === 0) {
    return next(new AppError('Email text is required', 400));
  }

    const systemContext = `You are an email spam detection AI for law enforcement. Analyze emails for spam, phishing, fraud, and malicious content.

Classify the email as either "Spam" or "Not Spam".

Identify spam indicators such as:
- Fraudulent tone or impersonation
- Urgency tactics or pressure
- Too-good-to-be-true offers
- Unknown sender behavior
- Suspicious or malicious links
- Data harvesting attempts
- Poor grammar or formatting
- Requests for sensitive information

Provide your response in this exact JSON format:
{
  "result": "Spam" or "Not Spam",
  "reason": "2-4 sentence explanation",
  "indicators": ["list", "of", "specific", "spam", "signals"],
  "confidence": "percentage as number between 0-100"
}`;

    const prompt = `Analyze this email for spam:

Subject: ${subject}

Email Content:
${emailText}

Provide detailed spam analysis in JSON format.`;

    const aiResponse = await generateText(prompt, systemContext);

    // Extract JSON from response
    const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Invalid AI response format');
    }

    const analysis = JSON.parse(jsonMatch[0]);

    // Validate response structure
    if (!analysis.result || !analysis.reason || !analysis.indicators || !analysis.confidence) {
      throw new Error('Incomplete spam analysis');
    }

  res.json({
    success: true,
    data: {
      ...analysis,
      timestamp: new Date().toISOString()
    }
  });
});

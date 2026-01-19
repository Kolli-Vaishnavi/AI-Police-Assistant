import React, { useState } from 'react';
import { Mail, Shield, AlertTriangle, CheckCircle, Loader } from 'lucide-react';
import { motion } from 'framer-motion';
import { spamAPI } from '../services/api';

const SpamDetector = () => {
  const [emailText, setEmailText] = useState('');
  const [subject, setSubject] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!emailText.trim()) {
      alert('Please enter email content to analyze');
      return;
    }

    setLoading(true);
    try {
      const response = await spamAPI.check({ emailText, subject });
      setResult(response.data);
    } catch (error) {
      alert('Error analyzing email: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setEmailText('');
    setSubject('');
    setResult(null);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-4xl font-bold mb-4">Email Spam Detector</h1>
        <p className="text-gray-600">AI-powered spam and phishing detection for law enforcement</p>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Input Section */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="card"
        >
          <h2 className="text-2xl font-bold mb-6">Email Content</h2>

          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Subject (Optional)</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Email subject line"
              className="input-field"
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">Email Content</label>
            <textarea
              value={emailText}
              onChange={(e) => setEmailText(e.target.value)}
              placeholder="Paste the email content here..."
              className="input-field min-h-[300px] resize-none font-mono text-sm"
            />
          </div>

          <div className="flex gap-4">
            <button
              onClick={handleAnalyze}
              disabled={!emailText.trim() || loading}
              className="btn-primary flex-1"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <Loader className="animate-spin mr-2" />
                  Analyzing...
                </span>
              ) : (
                <span className="flex items-center justify-center">
                  <Shield className="mr-2" />
                  Analyze Email
                </span>
              )}
            </button>
            <button
              onClick={handleClear}
              className="btn-secondary px-6"
            >
              Clear
            </button>
          </div>
        </motion.div>

        {/* Results Section */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="card"
        >
          <h2 className="text-2xl font-bold mb-6">Analysis Results</h2>

          {result ? (
            <div className="space-y-6">
              {/* Result Badge */}
              <div className={`rounded-lg p-6 text-center ${
                result.result === 'Spam' 
                  ? 'bg-red-50 border-2 border-red-500' 
                  : 'bg-green-50 border-2 border-green-500'
              }`}>
                <div className="flex items-center justify-center mb-3">
                  {result.result === 'Spam' ? (
                    <AlertTriangle className="w-12 h-12 text-red-600" />
                  ) : (
                    <CheckCircle className="w-12 h-12 text-green-600" />
                  )}
                </div>
                <h3 className={`text-3xl font-bold mb-2 ${
                  result.result === 'Spam' ? 'text-red-900' : 'text-green-900'
                }`}>
                  {result.result}
                </h3>
                <div className="text-sm font-medium">
                  Confidence: {result.confidence}%
                </div>
              </div>

              {/* Reason */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-2">Analysis</h4>
                <p className="text-gray-700 leading-relaxed">{result.reason}</p>
              </div>

              {/* Indicators */}
              {result.indicators && result.indicators.length > 0 && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-3">
                    {result.result === 'Spam' ? 'Spam Indicators' : 'Safety Indicators'}
                  </h4>
                  <div className="space-y-2">
                    {result.indicators.map((indicator, index) => (
                      <div key={index} className="flex items-start">
                        <div className={`w-2 h-2 rounded-full mt-2 mr-3 flex-shrink-0 ${
                          result.result === 'Spam' ? 'bg-red-500' : 'bg-green-500'
                        }`} />
                        <span className="text-gray-700">{indicator}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Warning for Spam */}
              {result.result === 'Spam' && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start">
                  <AlertTriangle className="w-5 h-5 text-red-600 mr-3 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-red-900">Security Warning</p>
                    <p className="text-sm text-red-700 mt-1">
                      Do not click any links, download attachments, or respond to this email. 
                      Report it to your IT security team.
                    </p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-center h-[400px] bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
              <div className="text-center text-gray-500">
                <Mail className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p>Analysis results will appear here</p>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Sample Emails Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="mt-8 card"
      >
        <h3 className="text-xl font-bold mb-4">Try Sample Emails</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <button
            onClick={() => {
              setSubject('URGENT: Your account will be suspended');
              setEmailText('Dear user,\n\nYour account has been flagged for suspicious activity. Click here immediately to verify your identity or your account will be permanently suspended within 24 hours.\n\nClick here: http://suspicious-link.com/verify\n\nBank Security Team');
              setResult(null);
            }}
            className="text-left p-4 border-2 border-gray-200 rounded-lg hover:border-primary transition-colors"
          >
            <div className="font-semibold text-red-600 mb-1">Sample Spam Email</div>
            <div className="text-sm text-gray-600">Phishing attempt with urgency tactics</div>
          </button>
          <button
            onClick={() => {
              setSubject('Meeting reminder for tomorrow');
              setEmailText('Hi team,\n\nJust a reminder about our project meeting tomorrow at 10 AM in Conference Room B. Please bring your progress reports.\n\nAgenda:\n- Project updates\n- Budget review\n- Next steps\n\nSee you there!\nJohn');
              setResult(null);
            }}
            className="text-left p-4 border-2 border-gray-200 rounded-lg hover:border-primary transition-colors"
          >
            <div className="font-semibold text-green-600 mb-1">Sample Legitimate Email</div>
            <div className="text-sm text-gray-600">Normal business communication</div>
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default SpamDetector;

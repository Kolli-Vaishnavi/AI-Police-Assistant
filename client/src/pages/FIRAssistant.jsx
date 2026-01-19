import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, FileText, Loader } from 'lucide-react';
import { motion } from 'framer-motion';
import { firAPI } from '../services/api';

const FIRAssistant = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [firDocument, setFirDocument] = useState('');
  const [loading, setLoading] = useState(false);
  const [recognition, setRecognition] = useState(null);
  const [recognitionSupported, setRecognitionSupported] = useState(false);
  const textareaRef = useRef(null);
  const recognitionRef = useRef(null);
  const finalTranscriptRef = useRef('');

  // Initialize Web Speech API
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      const recognitionInstance = new SpeechRecognition();
      recognitionInstance.continuous = true;
      recognitionInstance.interimResults = true;
      recognitionInstance.lang = 'en-US';

      recognitionInstance.onstart = () => {
        setIsRecording(true);
        finalTranscriptRef.current = '';
        setTranscription('');
      };

      recognitionInstance.onresult = (event) => {
        let interimTranscript = '';
        
        // Build complete final transcript from all final results
        let completeFinalTranscript = '';
        for (let i = 0; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            completeFinalTranscript += event.results[i][0].transcript + ' ';
          }
        }

        // Get interim transcript from the last non-final result
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (!event.results[i].isFinal) {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        // Update the transcription with all final results plus current interim
        setTranscription(completeFinalTranscript.trim() + (interimTranscript ? ' ' + interimTranscript : ''));
      };

      recognitionInstance.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        if (event.error === 'no-speech') {
          // User stopped speaking, but don't show error
          return;
        }
        alert('Speech recognition error: ' + event.error);
        setIsRecording(false);
      };

      recognitionInstance.onend = () => {
        setIsRecording(false);
      };

      setRecognition(recognitionInstance);
      setRecognitionSupported(true);
    } else {
      setRecognitionSupported(false);
      console.warn('Web Speech API not supported in this browser');
    }
  }, []);

  const handleRecordToggle = () => {
    if (!recognitionSupported) {
      alert('Voice recording is not supported in your browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    if (isRecording) {
      // Stop recording
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsRecording(false);
    } else {
      // Start recording
      if (recognition) {
        recognitionRef.current = recognition;
        recognition.start();
      }
    }
  };

  const handleGenerateFIR = async () => {
    if (!transcription.trim()) return;
    
    setLoading(true);
    try {
      const response = await firAPI.generate(transcription);
      setFirDocument(response.data.fir);
    } catch (error) {
      alert('Error generating FIR: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-4xl font-bold mb-4">AI FIR Assistant</h1>
        <p className="text-gray-600">Record voice details and generate FIR documents automatically</p>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Voice Recording Section */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="card"
        >
          <h2 className="text-2xl font-bold mb-6">Voice Recording</h2>
          
          <div className="flex flex-col items-center justify-center py-12">
            <button
              onClick={handleRecordToggle}
              className={`w-32 h-32 rounded-full flex items-center justify-center transition-all duration-300 ${
                isRecording
                  ? 'bg-red-500 hover:bg-red-600 animate-pulse'
                  : 'bg-primary hover:bg-blue-700'
              } text-white shadow-2xl`}
              aria-label={isRecording ? 'Stop recording' : 'Start recording'}
            >
              {isRecording ? <MicOff className="w-16 h-16" /> : <Mic className="w-16 h-16" />}
            </button>
            <p className="mt-6 text-lg font-medium">
              {isRecording ? 'Recording... Speak now' : 'Click to start recording'}
            </p>
            {!recognitionSupported && (
              <p className="mt-2 text-sm text-yellow-600">
                Voice recording requires Chrome, Edge, or Safari browser
              </p>
            )}
          </div>

          <div className="mt-6">
            <label className="block text-sm font-medium mb-2">Transcription</label>
            <textarea
              ref={textareaRef}
              value={transcription}
              onChange={(e) => setTranscription(e.target.value)}
              className="input-field min-h-[200px] resize-none"
              placeholder="Transcribed text will appear here... or type manually"
            />
          </div>

          <button
            onClick={handleGenerateFIR}
            disabled={!transcription.trim() || loading}
            className="btn-primary w-full mt-4"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <Loader className="animate-spin mr-2" />
                Generating FIR...
              </span>
            ) : (
              <span className="flex items-center justify-center">
                <FileText className="mr-2" />
                Generate FIR Document
              </span>
            )}
          </button>
        </motion.div>

        {/* FIR Document Section */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="card"
        >
          <h2 className="text-2xl font-bold mb-6">Generated FIR</h2>
          
          {firDocument ? (
            <div className="bg-gray-50 p-6 rounded-lg border border-gray-200 min-h-[400px] whitespace-pre-wrap">
              {firDocument}
            </div>
          ) : (
            <div className="flex items-center justify-center h-[400px] bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
              <div className="text-center text-gray-500">
                <FileText className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p>FIR document will appear here</p>
              </div>
            </div>
          )}

          {firDocument && (
            <button
              onClick={() => {
                const blob = new Blob([firDocument], { type: 'text/plain' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `FIR-${Date.now()}.txt`;
                a.click();
              }}
              className="btn-secondary w-full mt-4"
            >
              Download FIR
            </button>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default FIRAssistant;

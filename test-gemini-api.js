import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const API_KEY = process.env.GEMINI_API_KEY;

console.log('Testing Gemini API...\n');
console.log('API Key:', API_KEY ? `${API_KEY.substring(0, 10)}...` : 'NOT FOUND');
console.log('');

if (!API_KEY) {
  console.error('❌ GEMINI_API_KEY not found in .env file');
  console.log('\nPlease:');
  console.log('1. Go to: https://aistudio.google.com/app/apikey');
  console.log('2. Create a new API key');
  console.log('3. Add it to .env file: GEMINI_API_KEY=your_key_here');
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(API_KEY);

// Test different models
const modelsToTest = [
  'gemini-1.5-flash-latest',
  'gemini-1.5-pro-latest',
  'gemini-1.5-flash',
  'gemini-1.5-pro',
  'gemini-pro'
];

console.log('Testing models...\n');

for (const modelName of modelsToTest) {
  try {
    console.log(`Testing: ${modelName}...`);
    const model = genAI.getGenerativeModel({ model: modelName });
    const result = await model.generateContent('Say "Hello" in one word');
    const response = await result.response;
    const text = response.text();
    console.log(`✅ ${modelName} works! Response: ${text.trim()}`);
    console.log('\n✅ SUCCESS! This model works. Updating server...\n');
    
    // Show which model to use
    console.log(`Use this model in your code: "${modelName}"`);
    process.exit(0);
  } catch (error) {
    console.log(`❌ ${modelName} failed: ${error.message}`);
  }
}

console.log('\n❌ All models failed!');
console.log('\nPossible issues:');
console.log('1. API key is invalid or expired');
console.log('2. API key doesn\'t have access to Gemini models');
console.log('3. Network/firewall blocking the request');
console.log('4. API quota exceeded');
console.log('\nSolutions:');
console.log('1. Get a NEW API key from: https://aistudio.google.com/app/apikey');
console.log('2. Make sure you\'re signed in with a Google account');
console.log('3. Check your internet connection');
console.log('4. Try again in a few minutes');

import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const API_KEY = process.env.GEMINI_API_KEY;

console.log('Listing available Gemini models...\n');
console.log('API Key:', API_KEY ? `${API_KEY.substring(0, 10)}...` : 'NOT FOUND');
console.log('');

if (!API_KEY) {
  console.error('❌ GEMINI_API_KEY not found in .env file');
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(API_KEY);

try {
  console.log('Fetching available models...\n');
  
  // Try to list models
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`
  );
  
  if (!response.ok) {
    const error = await response.text();
    console.error('❌ Error:', error);
    console.log('\nThis API key might need to be activated.');
    console.log('Please go to: https://aistudio.google.com/');
    console.log('And try using the API key there first.');
    process.exit(1);
  }
  
  const data = await response.json();
  
  if (data.models && data.models.length > 0) {
    console.log('✅ Available models:\n');
    data.models.forEach(model => {
      if (model.name.includes('gemini')) {
        console.log(`  - ${model.name.replace('models/', '')}`);
        if (model.supportedGenerationMethods) {
          console.log(`    Methods: ${model.supportedGenerationMethods.join(', ')}`);
        }
      }
    });
  } else {
    console.log('❌ No models available for this API key');
  }
} catch (error) {
  console.error('❌ Error:', error.message);
  console.log('\nTroubleshooting:');
  console.log('1. Make sure the API key is correct');
  console.log('2. Try creating a new API key');
  console.log('3. Visit https://aistudio.google.com/ and accept terms');
}

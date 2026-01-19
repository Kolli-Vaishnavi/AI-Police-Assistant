import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const API_KEY = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(API_KEY);

console.log('Testing gemini-2.0-flash model...\n');

try {
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
  const result = await model.generateContent('Say "Hello, Police AI Assistant is working!" in one sentence.');
  const response = await result.response;
  const text = response.text();
  
  console.log('✅ SUCCESS! Model works!\n');
  console.log('Response:', text);
  console.log('\n🎉 All AI features should work now!');
  console.log('\nNext steps:');
  console.log('1. Stop the server (Ctrl+C)');
  console.log('2. Start it again: npm run dev');
  console.log('3. Test FIR Generation, Legal Query, etc.');
} catch (error) {
  console.error('❌ Error:', error.message);
}

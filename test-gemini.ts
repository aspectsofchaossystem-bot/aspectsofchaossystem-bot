import dotenv from 'dotenv';
dotenv.config({ path: 'backend/.env' });
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

async function test() {
  try {
    const result = await model.generateContent("What is a Monstera?");
    console.log("Success:", result.response.text());
  } catch (e) {
    console.error("Gemini Error:", e);
  }
}
test();

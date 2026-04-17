import { GoogleGenerativeAI } from '@google/generative-ai';
import fs from 'fs';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export interface PlantAnalysisResult {
  commonName: string;
  scientificName: string;
  genus: string;
  species: string;
  family: string;
  summary: string;
  careInfo: {
    light: string;
    water: string;
    humidity: string;
    temperature: string;
    soil: string;
    fertilizer: string;
    toxicity: string;
    difficulty: 'easy' | 'moderate' | 'difficult';
  };
  tags: string[];
}

const systemPrompt = `You are a botanical expert. Given a plant name (and optionally an image), provide detailed care information and classification. 

IMPORTANT: Respond ONLY with valid JSON, no markdown, no explanation. Use this exact structure:
{
  "commonName": "string",
  "scientificName": "string",
  "genus": "string",
  "species": "string",
  "family": "string",
  "summary": "string (2-3 sentences)",
  "careInfo": {
    "light": "string",
    "water": "string",
    "humidity": "string",
    "temperature": "string",
    "soil": "string",
    "fertilizer": "string",
    "toxicity": "string",
    "difficulty": "easy" or "moderate" or "difficult"
  },
  "tags": ["string", "string"]
}`;

export async function analyzePlant(
  plantName: string,
  imagePath?: string
): Promise<PlantAnalysisResult> {
  // Use mock if API key is the original boilerplate one
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY.includes('AIzaSyAAsYRn64vLV44hdXLNQJn5')) {
    console.log("Using mock plant analysis due to missing/fake Gemini API key.");
    return {
      commonName: plantName,
      scientificName: plantName + " botanicus",
      genus: plantName.split(' ')[0] || "Unknown",
      species: "species",
      family: "Araceae",
      summary: "This is a beautiful " + plantName + ", known for its lush foliage.",
      careInfo: {
        light: "Bright, indirect light",
        water: "Water when top 2 inches of soil are dry",
        humidity: "60%+",
        temperature: "18-27°C",
        soil: "Well-draining aroid mix",
        fertilizer: "Monthly during growing season",
        toxicity: "Toxic to pets",
        difficulty: "easy"
      },
      tags: ["tropical", "houseplant", "easy-care"]
    };
  }

  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  let result;

  if (imagePath && fs.existsSync(imagePath)) {
    // With image
    const imageData = fs.readFileSync(imagePath);
    const base64Image = imageData.toString('base64');
    const mimeType = imagePath.endsWith('.png') ? 'image/png' : 'image/jpeg';

    result = await model.generateContent([
      systemPrompt,
      `Plant name provided: "${plantName}". Verify this identification using the image and provide full botanical classification and care details.`,
      {
        inlineData: {
          mimeType,
          data: base64Image
        }
      }
    ]);
  } else {
    // Text only
    result = await model.generateContent([
      systemPrompt,
      `Provide complete botanical classification and care information for: "${plantName}"`
    ]);
  }

  const response = result.response.text();
  
  // Clean up response - remove markdown code blocks if present
  let jsonStr = response.trim();
  if (jsonStr.startsWith('```json')) {
    jsonStr = jsonStr.slice(7);
  } else if (jsonStr.startsWith('```')) {
    jsonStr = jsonStr.slice(3);
  }
  if (jsonStr.endsWith('```')) {
    jsonStr = jsonStr.slice(0, -3);
  }
  jsonStr = jsonStr.trim();

  try {
    return JSON.parse(jsonStr) as PlantAnalysisResult;
  } catch (e) {
    console.error('Failed to parse Gemini response:', response);
    throw new Error('Failed to parse plant analysis response');
  }
}


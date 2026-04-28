import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from './env.js';

let genAIClient: GoogleGenerativeAI | null = null;

/**
 * Returns a singleton GoogleGenerativeAI client.
 */
export function getGeminiClient(): GoogleGenerativeAI {
  if (genAIClient) return genAIClient;

  const apiKey = env.GEMINI_API_KEY;
  genAIClient = new GoogleGenerativeAI(apiKey);

  console.log(' Client initialized');
  return genAIClient;
}

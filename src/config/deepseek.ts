import OpenAI from 'openai';
import { env } from './env.js';

let deepseekClient: OpenAI | null = null;


export function getDeepSeekClient(): OpenAI {
  if (deepseekClient) return deepseekClient;

  deepseekClient = new OpenAI({
    apiKey: env.DEEPSEEK_API_KEY,
    baseURL: 'https://api.deepseek.com/v1',
  });
  return deepseekClient;
}

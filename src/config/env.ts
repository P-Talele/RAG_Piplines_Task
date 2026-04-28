import 'dotenv/config';



function requireVar(key: string): string {
  const value = process.env[key];
  if (!value || value.trim() === '') {
    throw new Error(`[Env] Missing required environment variable: ${key}`);
  }
  return value.trim();
}

function optionalVar(key: string, defaultValue: string): string {
  const value = process.env[key];
  return value && value.trim() !== '' ? value.trim() : defaultValue;
}

export const env = {
  PORT: parseInt(optionalVar('PORT', '3000'), 10),
  NODE_ENV: optionalVar('NODE_ENV', 'development'),
  MONGO_URI: requireVar('MONGO_URI'),
  QDRANT_URL: requireVar('QDRANT_URL'),
  GEMINI_API_KEY: requireVar('GEMINI_API_KEY'),
  DEEPSEEK_API_KEY: requireVar('DEEPSEEK_API_KEY'),
} as const;

export type Env = typeof env;

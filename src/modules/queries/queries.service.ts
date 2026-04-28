import { retrieve } from './retrieval.service.js';
import { generateAnswer } from './generation.service.js';
import type { RetrievedChunk, GenerationResult } from '../../types/index.js';

export interface QueryResult {
  answer: string;
  sources: string[];
  chunks: RetrievedChunk[];
}

export async function processQuery(query: string): Promise<QueryResult> {
  const chunks = await retrieve(query);
  const { answer, sources }: GenerationResult = await generateAnswer(query, chunks);
  return { answer, sources, chunks };
}

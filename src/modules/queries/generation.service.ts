import { getDeepSeekClient } from '../../config/deepseek.js';
import type { RetrievedChunk, GenerationResult } from '../../types/index.js';

const LLM_MODEL = 'deepseek-chat'; 
const MAX_TOKENS = 1024;
const CHUNK_CHAR_LIMIT = 600;

const SYSTEM_PROMPT =
  'You are a helpful assistant. Answer ONLY from the provided context. ' +
  'If the answer is not in the context, say so honestly.';

function buildUserPrompt(query: string, chunks: RetrievedChunk[]): string {
  const context = chunks
    .map((chunk, idx) => {
      const truncated =
        chunk.content.length > CHUNK_CHAR_LIMIT
          ? `${chunk.content.slice(0, CHUNK_CHAR_LIMIT)}…`
          : chunk.content;
      return `[${idx + 1}] ${chunk.title} — ${truncated}`;
    })
    .join('\n\n');

  return `Context:\n${context}\n\nQuestion: ${query}`;
}


export async function generateAnswer(
  query: string,
  chunks: RetrievedChunk[]
): Promise<GenerationResult> {
  const client = getDeepSeekClient();

  const completion = await client.chat.completions.create({
    model: LLM_MODEL,
    max_tokens: MAX_TOKENS,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: buildUserPrompt(query, chunks) },
    ],
  });

  const answer = completion.choices[0]?.message?.content;

  if (!answer || answer.trim().length === 0) {
    throw new Error('[Generation] DeepSeek returned an empty response');
  }

  const sources = [...new Set(chunks.map((c) => c.source))];


  return { answer, sources };
}

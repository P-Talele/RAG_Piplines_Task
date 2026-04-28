import { getGeminiClient } from '../../config/gemini.js';
import { getQdrantClient } from '../../config/qdrant.js';
import type { RetrievedChunk, QdrantPayload } from '../../types/index.js';


const COLLECTION_NAME = 'documents';
const EMBEDDING_MODEL = 'gemini-embedding-001';
const TOP_K = 5;
const SCORE_THRESHOLD = 0.72;

async function embedQuery(query: string): Promise<number[]> {
  const genAI = getGeminiClient();
  const model = genAI.getGenerativeModel({ model: EMBEDDING_MODEL });
  const result = await model.embedContent(query);
  const values = result.embedding.values;

  if (!values || values.length === 0) {
    throw new Error('[Retrieval] Gemini returned an empty query embedding');
  }
  return values;
}


function isQdrantPayload(value: unknown): value is QdrantPayload {
  if (typeof value !== 'object' || value === null) return false;
  const obj = value as Record<string, unknown>;
  return (
    typeof obj['mongoId'] === 'string' &&
    typeof obj['title'] === 'string' &&
    typeof obj['content'] === 'string' &&
    typeof obj['source'] === 'string'
  );
}


export async function retrieve(query: string): Promise<RetrievedChunk[]> {
  const queryVector = await embedQuery(query);
  const client = getQdrantClient();

  const searchResult = await client.search(COLLECTION_NAME, {
    vector: queryVector,
    limit: TOP_K,
    score_threshold: SCORE_THRESHOLD,
    with_payload: true,
  });

  const chunks: RetrievedChunk[] = [];

  for (const hit of searchResult) {
    if (!isQdrantPayload(hit.payload)) {
      console.warn('[Retrieval] Skipping hit with malformed payload:', hit.id);
      continue;
    }
    chunks.push({
      id: String(hit.id),
      score: hit.score,
      title: hit.payload.title,
      content: hit.payload.content,
      source: hit.payload.source,
    });
  }

  return chunks;
}

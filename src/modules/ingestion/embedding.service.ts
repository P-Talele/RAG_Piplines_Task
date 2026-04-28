import pLimit from 'p-limit';
import { getGeminiClient } from '../../config/gemini.js';
import { getQdrantClient } from '../../config/qdrant.js';
import type { MongoDocument } from '../../types/index.js';


const COLLECTION_NAME = 'documents';
const EMBEDDING_MODEL = 'gemini-embedding-001';
const VECTOR_SIZE = 768;
const CONCURRENCY_LIMIT = 5;



async function ensureCollection(): Promise<void> {
  const client = getQdrantClient();
  const { collections } = await client.getCollections();
  const exists = collections.some((c) => c.name === COLLECTION_NAME);

  if (!exists) {
    await client.createCollection(COLLECTION_NAME, {
      vectors: { size: VECTOR_SIZE, distance: 'Cosine' },
    });
  }
}



async function embedText(text: string): Promise<number[]> {
  const genAI = getGeminiClient();
  const model = genAI.getGenerativeModel({ model: EMBEDDING_MODEL });
  const result = await model.embedContent(text);
  const values = result.embedding.values;

  if (!values || values.length === 0) {
    throw new Error('[Embedding] Gemini returned an empty embedding');
  }
  return values;
}



export async function embedAndStore(docs: MongoDocument[]): Promise<void> {
  if (docs.length === 0) return;

  await ensureCollection();

  const client = getQdrantClient();
  const limit = pLimit(CONCURRENCY_LIMIT);

  const embeddedDocs = await Promise.all(
    docs.map((doc) =>
      limit(async () => {
        const vector = await embedText(doc.content);
        return { doc, vector };
      })
    )
  );

  const points = embeddedDocs.map(({ doc, vector }) => ({
    id: mongoIdToUuid(doc._id),
    vector,
    payload: {
      mongoId: doc._id,
      title: doc.title,
      content: doc.content,
      source: doc.source,
      createdAt: doc.createdAt.toISOString(),
    },
  }));

  await client.upsert(COLLECTION_NAME, { wait: true, points });

}



function mongoIdToUuid(mongoId: string): string {
  const hex = mongoId.padStart(32, '0');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

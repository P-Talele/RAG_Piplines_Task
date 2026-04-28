import { QdrantClient } from '@qdrant/js-client-rest';
import { env } from './env.js';

let qdrantClient: QdrantClient | null = null;

export function getQdrantClient(): QdrantClient {
  if (qdrantClient) return qdrantClient;

  const url = env.QDRANT_URL;

  qdrantClient = new QdrantClient({ url });

  return qdrantClient;
}

export async function isQdrantHealthy(): Promise<boolean> {
  try {
    const client = getQdrantClient();
    await client.getCollections();
    return true;
  } catch {
    return false;
  }
}

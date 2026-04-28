export interface MongoDocument {
  _id: string;
  title: string;
  content: string;
  source: string;
  createdAt: Date;
}

export interface IngestionResult {
  inserted: number;
  updated: number;
  duration_ms: number;
}

export interface QdrantPayload {
  mongoId: string;
  title: string;
  content: string;
  source: string;
  createdAt: string; 
}

export interface RetrievedChunk {
  id: string;
  score: number;
  title: string;
  content: string;
  source: string;
}

export interface GenerationResult {
  answer: string;
  sources: string[];
}

export interface QueryResponse {
  answer: string;
}

export interface AppError extends Error {
  statusCode?: number;
  details?: unknown;
}

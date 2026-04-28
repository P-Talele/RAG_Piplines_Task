import { DocumentModel } from '../../models/document.model.js';
import { embedAndStore } from './embedding.service.js';
import type { MongoDocument, IngestionResult } from '../../types/index.js';


const BATCH_SIZE = 100;



async function ingestFromDate(since: Date | null): Promise<IngestionResult> {
  const startTime = Date.now();
  let inserted = 0;
  let updated = 0;
  let lastId: string | null = null;
  let lastCreatedAt: Date | null = null;

  type CursorFilter = {
    createdAt?: { $gte: Date } | { $gt: Date };
    $or?: Array<{ createdAt: { $gt: Date } } | { createdAt: Date; _id: { $gt: string } }>;
  };


  while (true) {
    let filter: CursorFilter = {};

    if (lastId !== null && lastCreatedAt !== null) {
      filter = {
        $or: [
          { createdAt: { $gt: lastCreatedAt } },
          { createdAt: lastCreatedAt, _id: { $gt: lastId } },
        ],
      };
    } else if (since !== null) {
      filter = { createdAt: { $gte: since } };
    }

    const rawDocs = await DocumentModel.find(filter)
      .sort({ createdAt: 1, _id: 1 })
      .limit(BATCH_SIZE)
      .lean();

    if (rawDocs.length === 0) break;

    const batch: MongoDocument[] = rawDocs.map((d) => ({
      _id: (d._id as { toString(): string }).toString(),
      title: d.title,
      content: d.content,
      source: d.source,
      createdAt: d.createdAt,
    }));

    await embedAndStore(batch);

    if (since !== null) {
      updated += batch.length;
    } else {
      inserted += batch.length;
    }

    const last = rawDocs[rawDocs.length - 1];
    if (!last) break;

    lastCreatedAt = last.createdAt;
    lastId = (last._id as { toString(): string }).toString();



    if (rawDocs.length < BATCH_SIZE) break;
  }

  return { inserted, updated, duration_ms: Date.now() - startTime };
}



export async function ingestAll(): Promise<IngestionResult> {
  console.log('[Ingestion] Starting full ingestion...');
  return ingestFromDate(null);
}

export async function ingestSince(date: Date): Promise<IngestionResult> {
  console.log(`[Ingestion] Incremental ingestion since ${date.toISOString()}`);
  return ingestFromDate(date);
}

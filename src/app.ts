import 'reflect-metadata'; 
import './config/env.js';  
import express, { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { env } from './config/env.js';
import { connectMongo } from './config/db.js';
import ingestionRouter from './modules/ingestion/ingestion.route.js';
import queriesRouter from './modules/queries/queries.route.js';
import type { AppError } from './types/index.js';



const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());


app.use('/api/ingest', ingestionRouter);
app.use('/api/query', queriesRouter);

app.use((_req: Request, res: Response): void => {
  res.status(404).json({ error: 'Route not found' });
});


app.use((err: AppError, _req: Request, res: Response, _next: NextFunction): void => {
  const statusCode = err.statusCode ?? 500;
  const message = err.message ?? 'Internal Server Error';

  res.status(statusCode).json({ error: message });
});

async function bootstrap(): Promise<void> {
  await connectMongo();

  app.listen(env.PORT, () => {
    console.log(`RAG Pipeline running on port ${env.PORT}`);
  });
}

bootstrap().catch((err: Error) => {
  console.error('Fatal startup error:', err.message);
  process.exit(1);
});

export default app;

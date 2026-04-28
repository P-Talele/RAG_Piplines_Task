import { Router } from 'express';
import { ingestHandler } from './ingestion.controller.js';

const router = Router();

router.post('/', ingestHandler);

export default router;

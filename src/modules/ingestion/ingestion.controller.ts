import { Request, Response, NextFunction } from 'express';
import { validateDto, IngestBodyDto } from '../../types/dto.js';
import { ingestAll, ingestSince } from './ingestion.service.js';

export async function ingestHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const validation = await validateDto(IngestBodyDto, req.body);

    if (!validation.ok) {
      res.status(400).json({ error: 'Validation failed', details: validation.errors });
      return;
    }

    const { since } = validation.value;
    const result = since
      ? await ingestSince(new Date(since))
      : await ingestAll();

    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

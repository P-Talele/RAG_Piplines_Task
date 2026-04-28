import { Request, Response, NextFunction } from 'express';
import { validateDto, QueryBodyDto } from '../../types/dto.js';
import { processQuery } from './queries.service.js';
import type { QueryResponse } from '../../types/index.js';

export async function queryHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const validation = await validateDto(QueryBodyDto, req.body);

    if (!validation.ok) {
      res.status(400).json({ error: 'Validation failed', details: validation.errors });
      return;
    }

    const { answer } = await processQuery(validation.value.query);

    const response: QueryResponse = { answer };

    res.status(200).json(response);
  } catch (err) {
    next(err);
  }
}

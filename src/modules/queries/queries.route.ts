import { Router } from 'express';
import { queryHandler } from './queries.controller.js';

const router = Router();

router.post('/', queryHandler);

export default router;

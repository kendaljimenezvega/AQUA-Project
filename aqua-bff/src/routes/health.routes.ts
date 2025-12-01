import { Router, Request, Response } from 'express';
import type { HealthResponse } from '../types';

const router = Router();

router.get('/health', (_req: Request, res: Response<HealthResponse>): void => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

export default router;


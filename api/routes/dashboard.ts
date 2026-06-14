import { Router, type Response } from 'express';
import { successResponse } from '../utils/response.js';
import { authMiddleware, type AuthRequest } from '../middleware/auth.js';
import {
  mockCoreMetrics,
  mockOnTimeRanking,
  mockLoadFactorRanking,
  mockHeatmapData,
} from '../../shared/mockData.js';
import type { CoreMetrics, RankingItem, HeatmapPoint } from '../../shared/types.js';

const router = Router();

router.get(
  '/metrics',
  authMiddleware,
  (_req: AuthRequest, res: Response): void => {
    const data: CoreMetrics = mockCoreMetrics;
    successResponse(res, data);
  }
);

router.get(
  '/routes/ranking',
  authMiddleware,
  (req: AuthRequest, res: Response): void => {
    const type = (req.query.type as string) || 'on_time';
    const data: RankingItem[] = type === 'load_factor' ? mockLoadFactorRanking : mockOnTimeRanking;
    successResponse(res, data);
  }
);

router.get(
  '/heatmap',
  authMiddleware,
  (_req: AuthRequest, res: Response): void => {
    const data: HeatmapPoint[] = mockHeatmapData;
    successResponse(res, data);
  }
);

export default router;

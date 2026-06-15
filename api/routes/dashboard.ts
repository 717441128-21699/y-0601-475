import { Router, type Response } from 'express';
import { successResponse } from '../utils/response.js';
import { authMiddleware, getEffectiveScope, type AuthRequest } from '../middleware/auth.js';
import {
  mockOnTimeRanking,
  mockLoadFactorRanking,
  mockHeatmapData,
  filterRankingByLocation,
  filterHeatmapByLocation,
  computeCoreMetrics,
} from '../../shared/mockData.js';
import type { CoreMetrics, RankingItem, HeatmapPoint } from '../../shared/types.js';

const router = Router();

router.get(
  '/metrics',
  authMiddleware,
  (req: AuthRequest, res: Response): void => {
    const { city, district } = getEffectiveScope(req);
    const data: CoreMetrics = computeCoreMetrics(city, district);
    successResponse(res, data);
  }
);

router.get(
  '/routes/ranking',
  authMiddleware,
  (req: AuthRequest, res: Response): void => {
    const type = (req.query.type as string) || 'on_time';
    const { city, district } = getEffectiveScope(req);
    const baseRanking = type === 'load_factor' ? mockLoadFactorRanking : mockOnTimeRanking;
    const data: RankingItem[] = filterRankingByLocation(baseRanking, city, district);
    successResponse(res, data);
  }
);

router.get(
  '/heatmap',
  authMiddleware,
  (req: AuthRequest, res: Response): void => {
    const { city, district } = getEffectiveScope(req);
    const data: HeatmapPoint[] = filterHeatmapByLocation(mockHeatmapData, city, district);
    successResponse(res, data);
  }
);

export default router;

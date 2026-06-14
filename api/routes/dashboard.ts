import { Router, type Response } from 'express';
import { successResponse } from '../utils/response.js';
import { authMiddleware, type AuthRequest } from '../middleware/auth.js';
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

const getLocationFilters = (req: AuthRequest): { city?: string; district?: string } => {
  const isBureauAdmin = req.user?.role === 'bureau_admin';
  const city = (req.query.city as string) || (isBureauAdmin ? undefined : req.user?.city);
  const district = (req.query.district as string) || (isBureauAdmin ? undefined : req.user?.district);
  return { city, district };
};

router.get(
  '/metrics',
  authMiddleware,
  (req: AuthRequest, res: Response): void => {
    const { city, district } = getLocationFilters(req);
    const data: CoreMetrics = computeCoreMetrics(city, district);
    successResponse(res, data);
  }
);

router.get(
  '/routes/ranking',
  authMiddleware,
  (req: AuthRequest, res: Response): void => {
    const type = (req.query.type as string) || 'on_time';
    const { city, district } = getLocationFilters(req);
    const baseRanking = type === 'load_factor' ? mockLoadFactorRanking : mockOnTimeRanking;
    const data: RankingItem[] = filterRankingByLocation(baseRanking, city, district);
    successResponse(res, data);
  }
);

router.get(
  '/heatmap',
  authMiddleware,
  (req: AuthRequest, res: Response): void => {
    const { city, district } = getLocationFilters(req);
    const data: HeatmapPoint[] = filterHeatmapByLocation(mockHeatmapData, city, district);
    successResponse(res, data);
  }
);

export default router;

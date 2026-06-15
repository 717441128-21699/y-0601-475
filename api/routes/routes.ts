import { Router, type Response } from 'express';
import { successResponse, errorResponse } from '../utils/response.js';
import { authMiddleware, getEffectiveScope, type AuthRequest } from '../middleware/auth.js';
import {
  mockRoutes,
  mockStations,
  generatePassengerFlow,
  mockODMatrix,
  generateVehicleGPS,
  filterRoutesByLocation,
} from '../../shared/mockData.js';
import type { Route, Station, PassengerFlow, ODEntry, VehicleGPS } from '../../shared/types.js';

const router = Router();

router.get('/', authMiddleware, (req: AuthRequest, res: Response): void => {
  const { city, district } = getEffectiveScope(req);
  const status = req.query.status as string;

  let data: Route[] = filterRoutesByLocation([...mockRoutes], city, district);

  if (status) {
    data = data.filter(r => r.status === status);
  }

  successResponse(res, data);
});

router.get('/:id', authMiddleware, (req: AuthRequest, res: Response): void => {
  const { id } = req.params;
  const route = mockRoutes.find(r => r.id === id);

  if (!route) {
    errorResponse(res, '线路不存在', 404);
    return;
  }

  const { city, district } = getEffectiveScope(req);
  if (city && route.city !== city) {
    errorResponse(res, '权限不足，无法访问该线路', 403);
    return;
  }
  if (district && route.district !== district) {
    errorResponse(res, '权限不足，无法访问该线路', 403);
    return;
  }

  successResponse(res, route as Route);
});

router.get('/:id/stations', authMiddleware, (req: AuthRequest, res: Response): void => {
  const data: Station[] = mockStations;
  successResponse(res, data);
});

router.get(
  '/:id/passenger-flow',
  authMiddleware,
  (req: AuthRequest, res: Response): void => {
    const stationId = (req.query.stationId as string) || mockStations[0].id;
    const stationName = mockStations.find(s => s.id === stationId)?.name || mockStations[0].name;
    const data: PassengerFlow[] = generatePassengerFlow(stationId, stationName);
    successResponse(res, data);
  }
);

router.get('/:id/od-matrix', authMiddleware, (_req: AuthRequest, res: Response): void => {
  const data: ODEntry[] = mockODMatrix;
  successResponse(res, data);
});

router.get('/:id/vehicles', authMiddleware, (req: AuthRequest, res: Response): void => {
  const { id } = req.params;
  const data: VehicleGPS[] = generateVehicleGPS(id);
  successResponse(res, data);
});

export default router;

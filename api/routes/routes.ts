import { Router, type Response } from 'express';
import { successResponse } from '../utils/response.js';
import { authMiddleware, type AuthRequest } from '../middleware/auth.js';
import {
  mockRoutes,
  mockStations,
  generatePassengerFlow,
  mockODMatrix,
  generateVehicleGPS,
} from '../../shared/mockData.js';
import type { Route, Station, PassengerFlow, ODEntry, VehicleGPS } from '../../shared/types.js';

const router = Router();

router.get('/', authMiddleware, (req: AuthRequest, res: Response): void => {
  const city = req.query.city as string;
  const district = req.query.district as string;
  const status = req.query.status as string;

  let data: Route[] = [...mockRoutes];

  if (city) {
    data = data.filter(r => r.city === city);
  }
  if (district) {
    data = data.filter(r => r.district === district);
  }
  if (status) {
    data = data.filter(r => r.status === status);
  }

  successResponse(res, data);
});

router.get('/:id', authMiddleware, (req: AuthRequest, res: Response): void => {
  const { id } = req.params;
  const route = mockRoutes.find(r => r.id === id);

  if (!route) {
    successResponse(res, null, '线路不存在');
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

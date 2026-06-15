import { Router, type Response } from 'express';
import { successResponse, errorResponse } from '../utils/response.js';
import { authMiddleware, getEffectiveScope, type AuthRequest } from '../middleware/auth.js';
import {
  mockRoutes,
  mockStations,
  beijingStationNames,
  shanghaiStationNames,
  guangzhouStationNames,
  shenzhenStationNames,
  generatePassengerFlow,
  generateVehicleGPS,
  filterRoutesByLocation,
  getStationsForRoute,
} from '../../shared/mockData.js';
import type { Route, Station, PassengerFlow, ODEntry, VehicleGPS } from '../../shared/types.js';

const router = Router();

export const isRouteInScope = (
  route: Route,
  city?: string,
  district?: string
): boolean => {
  if (city && route.city !== city) return false;
  if (district && route.district !== district) return false;
  return true;
};

const validateRouteAccess = (
  req: AuthRequest,
  res: Response,
  routeId: string
): Route | null => {
  const route = mockRoutes.find(r => r.id === routeId);

  if (!route) {
    errorResponse(res, '线路不存在', 404);
    return null;
  }

  const { city, district } = getEffectiveScope(req);
  if (!isRouteInScope(route, city, district)) {
    errorResponse(res, '权限不足，无法访问该线路', 403);
    return null;
  }

  return route;
};

const getCityStationNames = (cityName: string): string[] => {
  switch (cityName) {
    case '北京市':
      return beijingStationNames;
    case '上海市':
      return shanghaiStationNames;
    case '广州市':
      return guangzhouStationNames;
    case '深圳市':
      return shenzhenStationNames;
    default:
      return beijingStationNames;
  }
};

const generateODMatrixForRoute = (route: Route): ODEntry[] => {
  const stationNames = getCityStationNames(route.city);
  const count = Math.min(route.stationCount, stationNames.length, 8);
  const routeStationNames = stationNames.slice(0, count);
  const odMatrix: ODEntry[] = [];

  for (let i = 0; i < routeStationNames.length; i++) {
    for (let j = i + 1; j < routeStationNames.length; j++) {
      if (Math.random() > 0.3) {
        odMatrix.push({
          origin: routeStationNames[i],
          destination: routeStationNames[j],
          count: Math.floor(100 + Math.random() * 900),
        });
      }
    }
  }
  return odMatrix;
};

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
  const route = validateRouteAccess(req, res, id);
  if (!route) return;
  successResponse(res, route as Route);
});

router.get('/:id/stations', authMiddleware, (req: AuthRequest, res: Response): void => {
  const { id } = req.params;
  const route = validateRouteAccess(req, res, id);
  if (!route) return;
  const data: Station[] = getStationsForRoute(route);
  successResponse(res, data);
});

router.get(
  '/:id/passenger-flow',
  authMiddleware,
  (req: AuthRequest, res: Response): void => {
    const { id } = req.params;
    const route = validateRouteAccess(req, res, id);
    if (!route) return;

    const routeStations = getStationsForRoute(route);

    const stationId = (req.query.stationId as string) || routeStations[0]?.id || mockStations[0].id;
    const station = routeStations.find(s => s.id === stationId) || routeStations[0] || mockStations[0];
    const data: PassengerFlow[] = generatePassengerFlow(station.id, station.name);
    successResponse(res, data);
  }
);

router.get('/:id/od-matrix', authMiddleware, (req: AuthRequest, res: Response): void => {
  const { id } = req.params;
  const route = validateRouteAccess(req, res, id);
  if (!route) return;
  const data: ODEntry[] = generateODMatrixForRoute(route);
  successResponse(res, data);
});

router.get('/:id/vehicles', authMiddleware, (req: AuthRequest, res: Response): void => {
  const { id } = req.params;
  const route = validateRouteAccess(req, res, id);
  if (!route) return;
  const data: VehicleGPS[] = generateVehicleGPS(id);
  successResponse(res, data);
});

export default router;

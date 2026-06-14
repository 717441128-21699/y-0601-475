import { Router, type Response } from 'express';
import { successResponse, errorResponse } from '../utils/response.js';
import { authMiddleware, type AuthRequest } from '../middleware/auth.js';
import { mockAlerts, mockRoutes, filterAlertsByLocation } from '../../shared/mockData.js';
import type { Alert, ApprovalStatus, AlertLevel } from '../../shared/types.js';

const router = Router();

const alerts: Alert[] = JSON.parse(JSON.stringify(mockAlerts));

const getLocationFilters = (req: AuthRequest): { city?: string; district?: string } => {
  const isBureauAdmin = req.user?.role === 'bureau_admin';
  const city = (req.query.city as string) || (isBureauAdmin ? undefined : req.user?.city);
  const district = (req.query.district as string) || (isBureauAdmin ? undefined : req.user?.district);
  return { city, district };
};

const createApprovalFlow = (): Alert['approvalFlow'] => [
  { id: `step-${Date.now()}-1`, role: 'dispatcher', status: 'pending' as ApprovalStatus, approver: '', comment: '', approvedAt: '' },
  { id: `step-${Date.now()}-2`, role: 'company', status: 'pending' as ApprovalStatus, approver: '', comment: '', approvedAt: '' },
  { id: `step-${Date.now()}-3`, role: 'bureau', status: 'pending' as ApprovalStatus, approver: '', comment: '', approvedAt: '' },
];

router.get('/', authMiddleware, (req: AuthRequest, res: Response): void => {
  const type = req.query.type as string;
  const level = req.query.level as string;
  const status = req.query.status as string;
  const { city, district } = getLocationFilters(req);

  let data: Alert[] = filterAlertsByLocation([...alerts], city, district);

  if (type) {
    data = data.filter(a => a.type === type);
  }
  if (level) {
    data = data.filter(a => a.level === Number(level));
  }
  if (status) {
    data = data.filter(a => a.status === status);
  }

  successResponse(res, data);
});

router.get('/:id', authMiddleware, (req: AuthRequest, res: Response): void => {
  const { id } = req.params;
  const alert = alerts.find(a => a.id === id);

  if (!alert) {
    errorResponse(res, '预警不存在', 404);
    return;
  }

  successResponse(res, alert as Alert);
});

router.post('/auto-check', authMiddleware, (req: AuthRequest, res: Response): void => {
  const { city, district } = getLocationFilters(req);
  const now = new Date();
  const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
  const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);

  const filteredRoutes = mockRoutes.filter(route => {
    if (city && route.city !== city) return false;
    if (district && route.district !== district) return false;
    return true;
  });

  filteredRoutes.forEach(route => {
    if (route.onTimeRate < 75) {
      const existingOnTimeAlert = alerts.find(
        a => a.routeId === route.id && a.type === 'on_time'
      );
      if (!existingOnTimeAlert) {
        const newAlert: Alert = {
          id: `alert-${String(alerts.length + 1).padStart(3, '0')}`,
          routeId: route.id,
          routeName: route.name,
          type: 'on_time',
          level: 1 as AlertLevel,
          metric: route.onTimeRate,
          threshold: 75,
          triggeredAt: threeDaysAgo.toISOString(),
          deadline: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'pending',
          approvalFlow: createApprovalFlow(),
        };
        alerts.push(newAlert);
      }
    }

    if (route.loadFactor > 100) {
      const existingLoadFactorAlert = alerts.find(
        a => a.routeId === route.id && a.type === 'load_factor'
      );
      if (!existingLoadFactorAlert) {
        const newAlert: Alert = {
          id: `alert-${String(alerts.length + 1).padStart(3, '0')}`,
          routeId: route.id,
          routeName: route.name,
          type: 'load_factor',
          level: 1 as AlertLevel,
          metric: route.loadFactor,
          threshold: 100,
          triggeredAt: threeDaysAgo.toISOString(),
          deadline: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'pending',
          approvalFlow: createApprovalFlow(),
        };
        alerts.push(newAlert);
      }
    }
  });

  alerts.forEach(alert => {
    const triggeredAt = new Date(alert.triggeredAt);
    if (alert.status === 'pending' && triggeredAt < twoDaysAgo) {
      alert.level = 2 as AlertLevel;
      alert.status = 'processing';
      if (alert.approvalFlow.length === 0) {
        alert.approvalFlow = createApprovalFlow();
      }
    }
  });

  const result = filterAlertsByLocation([...alerts], city, district);
  successResponse(res, result, '自动检查完成');
});

router.post('/:id/acknowledge', authMiddleware, (req: AuthRequest, res: Response): void => {
  const { id } = req.params;
  const alert = alerts.find(a => a.id === id);

  if (!alert) {
    errorResponse(res, '预警不存在', 404);
    return;
  }

  alert.status = 'processing';
  successResponse(res, alert as Alert, '预警已确认');
});

router.post('/:id/approve', authMiddleware, (req: AuthRequest, res: Response): void => {
  const { id } = req.params;
  const { role, comment, status } = req.body as {
    role: string;
    comment: string;
    status: ApprovalStatus;
  };

  const alert = alerts.find(a => a.id === id);
  if (!alert) {
    errorResponse(res, '预警不存在', 404);
    return;
  }

  const step = alert.approvalFlow.find(s => s.role === role);
  if (!step) {
    errorResponse(res, '审批步骤不存在', 400);
    return;
  }

  step.status = status;
  step.comment = comment;
  step.approver = req.user?.name || '未知用户';
  step.approvedAt = new Date().toISOString();

  const allApproved = alert.approvalFlow.every(s => s.status === 'approved');
  if (allApproved) {
    alert.status = 'approved';
  }

  successResponse(res, alert as Alert, '审批已提交');
});

router.post('/:id/resolve', authMiddleware, (req: AuthRequest, res: Response): void => {
  const { id } = req.params;
  const alert = alerts.find(a => a.id === id);

  if (!alert) {
    errorResponse(res, '预警不存在', 404);
    return;
  }

  alert.status = 'resolved';
  successResponse(res, alert as Alert, '预警已解决');
});

export default router;

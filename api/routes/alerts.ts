import { Router, type Response } from 'express';
import { successResponse, errorResponse } from '../utils/response.js';
import { authMiddleware, getEffectiveScope, type AuthRequest } from '../middleware/auth.js';
import { mockAlerts, mockRoutes, filterAlertsByLocation, filterRoutesByLocation } from '../../shared/mockData.js';
import type { Alert, ApprovalStatus, AlertLevel } from '../../shared/types.js';

const router = Router();

const alerts: Alert[] = JSON.parse(JSON.stringify(mockAlerts));

const isAlertInScope = (alert: Alert, city?: string, district?: string): boolean => {
  const route = mockRoutes.find(r => r.id === alert.routeId);
  if (!route) return false;
  if (city && route.city !== city) return false;
  if (district && route.district !== district) return false;
  return true;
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
  const { city, district } = getEffectiveScope(req);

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

  const { city, district } = getEffectiveScope(req);
  if (!isAlertInScope(alert, city, district)) {
    errorResponse(res, '权限不足，无法访问该预警', 403);
    return;
  }

  successResponse(res, alert as Alert);
});

router.post('/auto-check', authMiddleware, (req: AuthRequest, res: Response): void => {
  const { city, district } = getEffectiveScope(req);
  const now = new Date();
  const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
  const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);

  const filteredRoutes = filterRoutesByLocation(mockRoutes, city, district);
  const totalScanned = filteredRoutes.length;
  const newAlertIds: string[] = [];
  const upgradedAlertIds: string[] = [];

  filteredRoutes.forEach(route => {
    const onTimeConsecutiveDays = route.onTimeRate < 75 ? 3 : 0;
    const morningPeakLoadFactor = route.loadFactor * 1.15;

    if (onTimeConsecutiveDays >= 3 && route.onTimeRate < 75) {
      const existingOnTimeAlert = alerts.find(
        a => a.routeId === route.id && a.type === 'on_time'
      );
      if (!existingOnTimeAlert) {
        const newAlert: Alert = {
          id: `alert-${String(alerts.length + 1).padStart(3, '0')}`,
          routeId: route.id,
          routeName: route.name,
          city: route.city,
          district: route.district,
          type: 'on_time',
          level: 1 as AlertLevel,
          metric: route.onTimeRate,
          threshold: 75,
          triggeredAt: threeDaysAgo.toISOString(),
          deadline: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'pending',
          approvalFlow: createApprovalFlow(),
          consecutiveDays: onTimeConsecutiveDays,
          peakPeriod: '',
        };
        alerts.push(newAlert);
        newAlertIds.push(newAlert.id);
      }
    }

    if (morningPeakLoadFactor > 100) {
      const existingLoadFactorAlert = alerts.find(
        a => a.routeId === route.id && a.type === 'load_factor'
      );
      if (!existingLoadFactorAlert) {
        const newAlert: Alert = {
          id: `alert-${String(alerts.length + 1).padStart(3, '0')}`,
          routeId: route.id,
          routeName: route.name,
          city: route.city,
          district: route.district,
          type: 'load_factor',
          level: 1 as AlertLevel,
          metric: Math.round(morningPeakLoadFactor * 10) / 10,
          threshold: 100,
          triggeredAt: threeDaysAgo.toISOString(),
          deadline: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'pending',
          approvalFlow: createApprovalFlow(),
          consecutiveDays: 0,
          peakPeriod: '早高峰',
        };
        alerts.push(newAlert);
        newAlertIds.push(newAlert.id);
      }
    }
  });

  alerts.forEach(alert => {
    const triggeredAt = new Date(alert.triggeredAt);
    if (alert.status === 'pending' && triggeredAt < twoDaysAgo && alert.level === 1) {
      alert.level = 2 as AlertLevel;
      alert.status = 'processing';
      alert.autoUpgraded = true;
      if (alert.approvalFlow.length === 0) {
        alert.approvalFlow = createApprovalFlow();
      }
      upgradedAlertIds.push(alert.id);
    }
  });

  const result = filterAlertsByLocation([...alerts], city, district);
  const autoCheckResult = {
    totalScanned,
    newAlerts: newAlertIds.length,
    upgradedAlerts: upgradedAlertIds.length,
    upgradedAlertIds,
    alerts: result,
  };
  successResponse(res, autoCheckResult, '自动检测完成');
});

router.post('/:id/acknowledge', authMiddleware, (req: AuthRequest, res: Response): void => {
  const { id } = req.params;
  const alert = alerts.find(a => a.id === id);

  if (!alert) {
    errorResponse(res, '预警不存在', 404);
    return;
  }

  const { city, district } = getEffectiveScope(req);
  if (!isAlertInScope(alert, city, district)) {
    errorResponse(res, '权限不足，无法操作该预警', 403);
    return;
  }

  alert.status = 'processing';
  successResponse(res, alert as Alert, '预警已确认');
});

const getUserApprovalRole = (userRole?: string): string | null => {
  switch (userRole) {
    case 'dispatcher':
      return 'dispatcher';
    case 'company_admin':
      return 'company';
    case 'bureau_admin':
      return 'bureau';
    default:
      return null;
  }
};

const getApprovalRoleLabel = (role: string): string => {
  switch (role) {
    case 'dispatcher':
      return '调度员';
    case 'company':
      return '公司管理员';
    case 'bureau':
      return '局级管理员';
    default:
      return role;
  }
};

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

  const { city, district } = getEffectiveScope(req);
  if (!isAlertInScope(alert, city, district)) {
    errorResponse(res, '权限不足，无法操作该预警', 403);
    return;
  }

  const userAllowedRole = getUserApprovalRole(req.user?.role);
  if (!userAllowedRole) {
    errorResponse(res, '当前用户角色无审批权限', 403);
    return;
  }

  if (role !== userAllowedRole) {
    errorResponse(res, `无权限审批该步骤，您只能处理${getApprovalRoleLabel(userAllowedRole)}审批`, 403);
    return;
  }

  const hasRejected = alert.approvalFlow.some(s => s.status === 'rejected');
  if (hasRejected) {
    errorResponse(res, '审批流程已终止，无法继续审批', 403);
    return;
  }

  const roleOrder = ['dispatcher', 'company', 'bureau'];
  const currentIndex = roleOrder.indexOf(role);

  if (currentIndex > 0) {
    const prevRole = roleOrder[currentIndex - 1];
    const prevStep = alert.approvalFlow.find(s => s.role === prevRole);
    if (prevStep && prevStep.status !== 'approved') {
      errorResponse(res, '前一步尚未审批，无法提前审批当前步骤', 403);
      return;
    }
  }

  const step = alert.approvalFlow.find(s => s.role === role);
  if (!step) {
    errorResponse(res, '审批步骤不存在', 400);
    return;
  }

  if (step.status !== 'pending') {
    errorResponse(res, '该步骤已处理，无法重复审批', 400);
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

  const { city, district } = getEffectiveScope(req);
  if (!isAlertInScope(alert, city, district)) {
    errorResponse(res, '权限不足，无法操作该预警', 403);
    return;
  }

  alert.status = 'resolved';
  successResponse(res, alert as Alert, '预警已解决');
});

export default router;

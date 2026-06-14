import { Router, type Response } from 'express';
import { successResponse, errorResponse } from '../utils/response.js';
import { authMiddleware, type AuthRequest } from '../middleware/auth.js';
import { mockAlerts } from '../../shared/mockData.js';
import type { Alert, ApprovalStatus } from '../../shared/types.js';

const router = Router();

router.get('/', authMiddleware, (req: AuthRequest, res: Response): void => {
  const type = req.query.type as string;
  const level = req.query.level as string;
  const status = req.query.status as string;

  let data: Alert[] = [...mockAlerts];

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
  const alert = mockAlerts.find(a => a.id === id);

  if (!alert) {
    errorResponse(res, '预警不存在', 404);
    return;
  }

  successResponse(res, alert as Alert);
});

router.post('/:id/acknowledge', authMiddleware, (req: AuthRequest, res: Response): void => {
  const { id } = req.params;
  const alert = mockAlerts.find(a => a.id === id);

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

  const alert = mockAlerts.find(a => a.id === id);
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
  const alert = mockAlerts.find(a => a.id === id);

  if (!alert) {
    errorResponse(res, '预警不存在', 404);
    return;
  }

  alert.status = 'resolved';
  successResponse(res, alert as Alert, '预警已解决');
});

export default router;

import { Router, type Response } from 'express';
import { successResponse, errorResponse } from '../utils/response.js';
import { authMiddleware, roleMiddleware, getEffectiveScope, type AuthRequest } from '../middleware/auth.js';
import { mockWeeklyReports } from '../../shared/mockData.js';
import type { WeeklyReport } from '../../shared/types.js';

const router = Router();

router.get(
  '/',
  authMiddleware,
  roleMiddleware(['company_admin', 'bureau_admin']),
  (req: AuthRequest, res: Response): void => {
    const { city } = getEffectiveScope(req);

    let data: WeeklyReport[] = [...mockWeeklyReports];
    if (city) {
      data = data.filter(r => r.city === city);
    }

    successResponse(res, data);
  }
);

router.get(
  '/:id',
  authMiddleware,
  roleMiddleware(['company_admin', 'bureau_admin']),
  (req: AuthRequest, res: Response): void => {
    const { id } = req.params;
    const report = mockWeeklyReports.find(r => r.id === id);

    if (!report) {
      errorResponse(res, '报告不存在', 404);
      return;
    }

    const { city } = getEffectiveScope(req);
    if (city && report.city !== city) {
      errorResponse(res, '权限不足，无法访问该报告', 403);
      return;
    }

    successResponse(res, report as WeeklyReport);
  }
);

router.get(
  '/:id/download',
  authMiddleware,
  roleMiddleware(['company_admin', 'bureau_admin']),
  (req: AuthRequest, res: Response): void => {
    const { id } = req.params;
    const report = mockWeeklyReports.find(r => r.id === id);

    if (!report) {
      errorResponse(res, '报告不存在', 404);
      return;
    }

    const { city } = getEffectiveScope(req);
    if (city && report.city !== city) {
      errorResponse(res, '权限不足，无法下载该报告', 403);
      return;
    }

    const csvContent = [
      ['全国公交客运运营周度报告'],
      [`报告周期: ${report.weekStart} 至 ${report.weekEnd}`],
      [`城市: ${report.city}`],
      [],
      ['指标', '数值', '同比变化'],
      ['平均准点率', `${report.avgOnTimeRate}%`, `${report.onTimeRateYoY > 0 ? '+' : ''}${report.onTimeRateYoY}%`],
      ['平均满载率', `${report.avgLoadFactor}%`, '-'],
      ['高峰事件数', report.peakEvents, '-'],
      ['预警解决数', report.alertsResolved, '-'],
      [],
      ['优化建议:'],
      ...report.recommendations.map(r => [r]),
    ].map(row => row.join(',')).join('\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename=weekly_report_${id}.csv`);
    res.send('\uFEFF' + csvContent);
  }
);

export default router;

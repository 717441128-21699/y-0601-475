import { Router, type Response } from 'express';
import { successResponse, errorResponse } from '../utils/response.js';
import { authMiddleware, getEffectiveScope, type AuthRequest } from '../middleware/auth.js';
import { mockCapacityForecasts, filterForecastsByLocation, mockRoutes } from '../../shared/mockData.js';
import type { CapacityForecast, ForecastResult } from '../../shared/types.js';
import XLSX from 'xlsx';

const router = Router();

const isForecastInScope = (forecast: CapacityForecast, city?: string, district?: string): boolean => {
  const route = mockRoutes.find(r => r.id === forecast.routeId);
  if (!route) return false;
  if (city && route.city !== city) return false;
  if (district && route.district !== district) return false;
  return true;
};

router.get('/upload-template', authMiddleware, (_req: AuthRequest, res: Response): void => {
  const templateData = [
    ['日期', '线路编号', '线路名称', '预计客流', '备注'],
    ['2026-06-20', 'BUS001', '1路公交', 45000, '端午节'],
    ['2026-06-20', 'BUS300', '300路内环', 68000, '端午节'],
  ];

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(templateData);
  XLSX.utils.book_append_sheet(wb, ws, '节假日计划');

  const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename=holiday_plan_template.xlsx');
  res.send(buffer);
});

router.post('/upload', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.body || !req.body.file) {
      errorResponse(res, '请上传Excel文件');
      return;
    }

    const { file } = req.body;
    const buffer = Buffer.from(file, 'base64');
    const wb = XLSX.read(buffer);
    const ws = wb.Sheets[wb.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(ws);

    if (data.length === 0) {
      errorResponse(res, 'Excel文件内容为空');
      return;
    }

    const planId = `plan-${Date.now()}`;
    successResponse(res, {
      planId,
      rowCount: data.length,
      preview: data.slice(0, 5),
    }, '文件上传成功');
  } catch {
    errorResponse(res, '文件解析失败，请检查格式', 400);
  }
});

router.get('/demo', authMiddleware, (req: AuthRequest, res: Response): void => {
  const { city, district } = getEffectiveScope(req);
  const forecasts = filterForecastsByLocation([...mockCapacityForecasts], city, district);
  const result: ForecastResult = {
    holidayPlanId: `plan-demo-${Date.now()}`,
    forecasts,
    generatedAt: new Date().toISOString(),
  };
  successResponse(res, result);
});

router.get('/:id', authMiddleware, (req: AuthRequest, res: Response): void => {
  const { city, district } = getEffectiveScope(req);
  const forecasts = filterForecastsByLocation([...mockCapacityForecasts], city, district);
  const { id } = req.params;
  const data = forecasts.find(f => f.routeId === id);
  
  if (!data) {
    const allForecast = mockCapacityForecasts.find(f => f.routeId === id);
    if (allForecast && !isForecastInScope(allForecast, city, district)) {
      errorResponse(res, '权限不足，无法访问该预测', 403);
      return;
    }
    errorResponse(res, '预测不存在', 404);
    return;
  }
  
  successResponse(res, data);
});

router.post('/:id/confirm', authMiddleware, (req: AuthRequest, res: Response): void => {
  const { id } = req.params;
  const { city, district } = getEffectiveScope(req);
  
  const forecast = mockCapacityForecasts.find(f => f.routeId === id);
  if (forecast && !isForecastInScope(forecast, city, district)) {
    errorResponse(res, '权限不足，无法操作该预测', 403);
    return;
  }

  const { adjustments } = req.body as { adjustments: Array<{ id: string; confirmed: boolean }> };

  successResponse(res, {
    confirmed: adjustments.filter(a => a.confirmed).length,
    total: adjustments.length,
  }, '调度方案已确认');
});

export default router;

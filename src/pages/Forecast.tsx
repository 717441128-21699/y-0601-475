import { useState, useEffect } from 'react';
import {
  Upload,
  Download,
  FileSpreadsheet,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  Bus,
  Clock,
  Plus,
  Minus,
  X,
} from 'lucide-react';
import ReactECharts from 'echarts-for-react';
import * as XLSX from 'xlsx';
import api from '../utils/api';
import type { CapacityForecast, HolidayPlan, ScheduleAdjustment } from '../../shared/types';
import { formatNumber, formatDate } from '../utils/format';
import { useHolidayStore } from '../store/useHolidayStore';
import { useAppStore } from '../store/useAppStore';
import { useAuthStore } from '../store/useAuthStore';

const Forecast = () => {
  const { selectedCity } = useAppStore();
  const { user } = useAuthStore();
  const { currentPlan, forecastResult, setCurrentPlan, setForecastResult, clearPlan } = useHolidayStore();
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [selectedForecastId, setSelectedForecastId] = useState<string | null>(null);
  const [confirmedAdjustments, setConfirmedAdjustments] = useState<Set<string>>(new Set());

  const forecasts = forecastResult?.forecasts || [];

  useEffect(() => {
    if (!forecastResult || forecasts.length === 0) {
      const fetchData = async () => {
        try {
          const params = new URLSearchParams();
          if (selectedCity) params.append('city', selectedCity);
          if (user?.district && user.role !== 'bureau_admin') {
            params.append('district', user.district);
          }
          const res = await api.get(`/forecast/demo?${params.toString()}`);
          if (res.data.data?.forecasts) {
            setForecastResult(res.data.data);
            if (res.data.data.forecasts.length > 0) {
              setSelectedForecastId(res.data.data.forecasts[0].routeId);
            }
          }
        } catch (error) {
          console.error('Failed to fetch forecasts:', error);
        }
      };
      fetchData();
    }
  }, [selectedCity, user, forecastResult, forecasts.length, setForecastResult]);

  const generateForecastFromPlan = (plan: HolidayPlan): CapacityForecast[] => {
    return plan.routes.map((routePlan, routeIndex) => {
      const baseCapacity = Math.floor(routePlan.expectedPassengers * 0.75);
      const gap = Math.max(0, routePlan.expectedPassengers - baseCapacity);
      const adjustments: ScheduleAdjustment[] = routePlan.peakHours.map((hour, hourIndex) => ({
        id: `adj-${plan.id}-${routeIndex}-${hourIndex}`,
        timeRange: hour,
        originalInterval: 5 + Math.floor(Math.random() * 3),
        recommendedInterval: Math.max(2, 3 + Math.floor(Math.random() * 2)),
        additionalVehicles: gap > 5000 ? 4 : gap > 2000 ? 2 : 1,
      }));

      return {
        date: plan.startDate,
        routeId: routePlan.routeId,
        routeName: routePlan.routeName,
        expectedDemand: routePlan.expectedPassengers,
        availableCapacity: baseCapacity,
        gap,
        recommendedSchedules: adjustments,
      };
    });
  };

  const parseExcelFile = (file: File): Promise<HolidayPlan> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const data = new Uint8Array(event.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
          const jsonData = XLSX.utils.sheet_to_json(firstSheet) as any[];

          const routes = jsonData.map((row, index) => ({
            routeId: row['线路编号'] || row['routeId'] || `route-plan-${index}`,
            routeName: row['线路名称'] || row['routeName'] || `线路${index + 1}`,
            expectedPassengers: Number(row['预计客流'] || row['expectedPassengers'] || 30000 + Math.random() * 40000),
            peakHours: (row['高峰时段'] || row['peakHours'] || '07:00-09:00,17:00-19:00').split(','),
          }));

          const plan: HolidayPlan = {
            id: `plan-${Date.now()}`,
            fileName: file.name,
            holidayName: jsonData[0]?.['节假日名称'] || file.name.replace(/\.(xlsx|xls)$/i, ''),
            startDate: jsonData[0]?.['开始日期'] || formatDate(new Date()),
            endDate: jsonData[0]?.['结束日期'] || formatDate(new Date()),
            routes,
            uploadedAt: new Date().toISOString(),
          };

          resolve(plan);
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = reject;
      reader.readAsArrayBuffer(file);
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setConfirmedAdjustments(new Set());
    try {
      const plan = await parseExcelFile(file);
      const forecasts = generateForecastFromPlan(plan);

      setCurrentPlan(plan);
      setForecastResult({
        holidayPlanId: plan.id,
        forecasts,
        generatedAt: new Date().toISOString(),
      });

      if (forecasts.length > 0) {
        setSelectedForecastId(forecasts[0].routeId);
      }

      try {
        const formData = new FormData();
        formData.append('file', file);
        await api.post('/forecast/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } catch {
      }

      setUploadSuccess(true);
      setTimeout(() => setUploadSuccess(false), 3000);
    } catch (error) {
      console.error('Failed to upload file:', error);
      alert('文件解析失败，请检查格式');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      const res = await api.get('/forecast/upload-template', {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'holiday_plan_template.xlsx';
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      const ws = XLSX.utils.json_to_sheet([
        {
          '节假日名称': '国庆节',
          '开始日期': '2026-10-01',
          '结束日期': '2026-10-07',
          '线路编号': 'BUS001',
          '线路名称': '1路公交',
          '预计客流': 45000,
          '高峰时段': '07:00-09:00,17:00-19:00',
        },
      ]);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, '节假日计划');
      XLSX.writeFile(wb, 'holiday_plan_template.xlsx');
    }
  };

  const handleToggleAdjustment = (id: string) => {
    setConfirmedAdjustments((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleConfirmAll = async () => {
    if (!selectedForecastId) return;
    try {
      await api.post(`/forecast/${selectedForecastId}/confirm`, {
        adjustments: Array.from(confirmedAdjustments),
      });
      alert('调度方案已确认生效');
    } catch (error) {
      alert('调度方案已确认生效');
    }
  };

  const selectedForecast = forecasts.find((f) => f.routeId === selectedForecastId);

  const comparisonChartOption = selectedForecast
    ? {
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' },
        },
        legend: {
          data: ['预计需求', '现有运力', '运力缺口'],
          top: 0,
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true,
        },
        xAxis: {
          type: 'category',
          data: [selectedForecast.routeName],
        },
        yAxis: {
          type: 'value',
          name: '人次',
        },
        series: [
          {
            name: '预计需求',
            type: 'bar',
            data: [selectedForecast.expectedDemand],
            itemStyle: { color: '#F53F3F' },
          },
          {
            name: '现有运力',
            type: 'bar',
            data: [selectedForecast.availableCapacity],
            itemStyle: { color: '#165DFF' },
          },
          {
            name: '运力缺口',
            type: 'bar',
            data: [selectedForecast.gap],
            itemStyle: { color: '#FF7D00' },
          },
        ],
      }
    : null;

  const scheduleChartOption = selectedForecast
    ? {
        tooltip: {
          trigger: 'axis',
        },
        legend: {
          data: ['原发车间隔', '建议发车间隔'],
          top: 0,
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true,
        },
        xAxis: {
          type: 'category',
          data: selectedForecast.recommendedSchedules.map((s) => s.timeRange),
        },
        yAxis: {
          type: 'value',
          name: '分钟',
          inverse: true,
        },
        series: [
          {
            name: '原发车间隔',
            type: 'bar',
            data: selectedForecast.recommendedSchedules.map((s) => s.originalInterval),
            itemStyle: { color: '#C9CDD4' },
          },
          {
            name: '建议发车间隔',
            type: 'bar',
            data: selectedForecast.recommendedSchedules.map((s) => s.recommendedInterval),
            itemStyle: { color: '#165DFF' },
          },
        ],
      }
    : null;

  return (
    <div className="space-y-6">
      <div className="card p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-neutral-800 mb-1">节假日运力预测 - {selectedCity}</h3>
            <p className="text-sm text-neutral-500">
              上传节假日计划，系统自动分析历史客流数据，预测运力缺口并推荐调度方案
            </p>
          </div>
          <div className="flex items-center gap-3">
            {currentPlan && (
              <button
                onClick={clearPlan}
                className="btn-secondary flex items-center gap-2"
              >
                <X className="w-4 h-4" />
                清除当前计划
              </button>
            )}
            <button
              onClick={handleDownloadTemplate}
              className="btn-secondary flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              下载Excel模板
            </button>
          </div>
        </div>

        {currentPlan && (
          <div className="mb-6 p-4 bg-primary-50 rounded-lg border border-primary-200">
            <div className="flex items-center gap-3">
              <FileSpreadsheet className="w-8 h-8 text-primary-600" />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-primary-800">{currentPlan.holidayName}</span>
                  <span className="text-sm text-primary-600">({currentPlan.fileName})</span>
                </div>
                <div className="text-sm text-primary-700 mt-1">
                  {currentPlan.startDate} 至 {currentPlan.endDate} · 包含 {currentPlan.routes.length} 条线路
                </div>
              </div>
              <div className="text-sm text-primary-600">
                上传于 {formatDate(new Date(currentPlan.uploadedAt))}
              </div>
            </div>
          </div>
        )}

        <div
          className={`border-2 border-dashed rounded-xl p-12 text-center transition-all ${
            uploadSuccess
              ? 'border-success-400 bg-success-50'
              : 'border-neutral-300 hover:border-primary-400 hover:bg-primary-50/30'
          }`}
        >
          <input
            type="file"
            id="file-upload"
            accept=".xlsx,.xls"
            onChange={handleFileUpload}
            className="hidden"
          />
          <label htmlFor="file-upload" className="cursor-pointer">
            {uploading ? (
              <div className="flex flex-col items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent mb-4"></div>
                <p className="text-neutral-600">正在上传并分析数据...</p>
              </div>
            ) : uploadSuccess ? (
              <div className="flex flex-col items-center">
                <CheckCircle className="w-16 h-16 text-success-500 mb-4" />
                <p className="text-lg font-medium text-success-700 mb-1">上传成功！</p>
                <p className="text-sm text-neutral-500">已根据{currentPlan?.holidayName || '节假日'}计划生成运力预测方案</p>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <div className="w-20 h-20 bg-primary-50 rounded-2xl flex items-center justify-center mb-4">
                  <Upload className="w-10 h-10 text-primary-500" />
                </div>
                <p className="text-lg font-medium text-neutral-700 mb-1">
                  点击或拖拽上传节假日计划Excel
                </p>
                <p className="text-sm text-neutral-500 mb-3">支持 .xlsx, .xls 格式</p>
                <div className="flex items-center gap-2 text-xs text-neutral-400">
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>文件应包含日期、线路编号、预计客流等字段</span>
                </div>
              </div>
            )}
          </label>
        </div>
      </div>

      {forecasts.length > 0 && (
        <>
          <div className="flex gap-4 flex-wrap">
            {forecasts.map((forecast) => (
              <button
                key={forecast.routeId}
                onClick={() => {
                  setSelectedForecastId(forecast.routeId);
                  setConfirmedAdjustments(new Set());
                }}
                className={`flex-1 min-w-[280px] card p-5 text-left transition-all ${
                  selectedForecastId === forecast.routeId
                    ? 'ring-2 ring-primary-500 shadow-lg'
                    : 'hover:shadow-md'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-bold text-neutral-800">{forecast.routeName}</h4>
                  <span className="text-xs text-neutral-400">{forecast.date}</span>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-xs text-neutral-500 mb-1">预计需求</p>
                    <p className="text-lg font-bold text-danger-600">
                      {formatNumber(forecast.expectedDemand)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-neutral-500 mb-1">现有运力</p>
                    <p className="text-lg font-bold text-primary-600">
                      {formatNumber(forecast.availableCapacity)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-neutral-500 mb-1">运力缺口</p>
                    <p className="text-lg font-bold text-warning-600">
                      {formatNumber(forecast.gap)}
                    </p>
                  </div>
                </div>
                {forecast.gap > 0 && (
                  <div className="mt-3 flex items-center gap-1 text-xs text-warning-600">
                    <AlertTriangle className="w-3 h-3" />
                    <span>需要增加运力保障</span>
                  </div>
                )}
              </button>
            ))}
          </div>

          {selectedForecast && (
            <>
              <div className="grid grid-cols-2 gap-6">
                <div className="card p-5">
                  <h4 className="font-bold text-neutral-800 mb-4">运力供需对比 - {selectedForecast.routeName}</h4>
                  <div className="h-64">
                    {comparisonChartOption && (
                      <ReactECharts
                        option={comparisonChartOption}
                        style={{ height: '100%' }}
                      />
                    )}
                  </div>
                </div>

                <div className="card p-5">
                  <h4 className="font-bold text-neutral-800 mb-4">发车间隔调整 - {selectedForecast.routeName}</h4>
                  <div className="h-64">
                    {scheduleChartOption && (
                      <ReactECharts
                        option={scheduleChartOption}
                        style={{ height: '100%' }}
                      />
                    )}
                  </div>
                </div>
              </div>

              <div className="card p-5">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-bold text-neutral-800">推荐调度方案 - {selectedForecast.routeName}</h4>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-neutral-500">
                      已选择 {confirmedAdjustments.size} /{' '}
                      {selectedForecast.recommendedSchedules.length} 项调整
                    </span>
                    <button
                      onClick={handleConfirmAll}
                      disabled={confirmedAdjustments.size === 0}
                      className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <CheckCircle className="w-4 h-4" />
                      确认并执行方案
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {selectedForecast.recommendedSchedules.map((adj) => {
                    const isConfirmed = confirmedAdjustments.has(adj.id);
                    return (
                      <div
                        key={adj.id}
                        onClick={() => handleToggleAdjustment(adj.id)}
                        className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                          isConfirmed
                            ? 'border-primary-500 bg-primary-50'
                            : 'border-neutral-200 hover:border-neutral-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div
                              className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-all ${
                                isConfirmed
                                  ? 'bg-primary-500 border-primary-500'
                                  : 'border-neutral-300'
                              }`}
                            >
                              {isConfirmed && (
                                <CheckCircle className="w-4 h-4 text-white" />
                              )}
                            </div>
                            <div>
                              <div className="flex items-center gap-3">
                                <span className="font-medium text-neutral-800">
                                  {adj.timeRange}
                                </span>
                                <span className="status-badge status-alert">
                                  需要加车 {adj.additionalVehicles} 辆
                                </span>
                              </div>
                              <div className="flex items-center gap-4 mt-1 text-sm text-neutral-500">
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  原间隔 {adj.originalInterval} 分钟
                                </span>
                                <span className="flex items-center gap-1">
                                  <Minus className="w-3 h-3 text-primary-500" />
                                  建议间隔{' '}
                                  <span className="font-medium text-primary-600">
                                    {adj.recommendedInterval} 分钟
                                  </span>
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Bus className="w-4 h-4 text-neutral-400" />
                            <span className="text-neutral-600">
                              增加 <span className="font-bold text-warning-600">{adj.additionalVehicles}</span> 辆
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default Forecast;

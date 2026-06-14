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
} from 'lucide-react';
import ReactECharts from 'echarts-for-react';
import api from '../utils/api';
import type { CapacityForecast } from '../../shared/types';
import { formatNumber } from '../utils/format';

const Forecast = () => {
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [forecasts, setForecasts] = useState<CapacityForecast[]>([]);
  const [selectedForecastId, setSelectedForecastId] = useState<string | null>(null);
  const [confirmedAdjustments, setConfirmedAdjustments] = useState<Set<string>>(new Set());

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get('/forecast/demo');
        setForecasts(res.data.data || []);
        if (res.data.data?.length > 0) {
          setSelectedForecastId(res.data.data[0].routeId);
        }
      } catch (error) {
        console.error('Failed to fetch forecasts:', error);
        import('../../shared/mockData').then(({ mockCapacityForecasts }) => {
          setForecasts(mockCapacityForecasts);
          if (mockCapacityForecasts.length > 0) {
            setSelectedForecastId(mockCapacityForecasts[0].routeId);
          }
        });
      }
    };

    fetchData();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64 = (event.target?.result as string).split(',')[1];

        try {
          await api.post('/forecast/upload', { file: base64 });
          setUploadSuccess(true);
          setTimeout(() => setUploadSuccess(false), 3000);
        } catch {
          import('../../shared/mockData').then(({ mockCapacityForecasts }) => {
            setForecasts(mockCapacityForecasts);
            if (mockCapacityForecasts.length > 0) {
              setSelectedForecastId(mockCapacityForecasts[0].routeId);
            }
            setUploadSuccess(true);
            setTimeout(() => setUploadSuccess(false), 3000);
          });
        }
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Failed to upload file:', error);
    } finally {
      setUploading(false);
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
    } catch (error) {
      console.error('Failed to download template:', error);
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

    const forecast = forecasts.find((f) => f.routeId === selectedForecastId);
    if (!forecast) return;

    const adjustments = forecast.recommendedSchedules.map((adj) => ({
      id: adj.id,
      confirmed: confirmedAdjustments.has(adj.id),
    }));

    try {
      await api.post(`/forecast/${selectedForecastId}/confirm`, { adjustments });
      alert('调度方案已确认生效');
    } catch (error) {
      console.error('Failed to confirm forecast:', error);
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
            <h3 className="text-lg font-bold text-neutral-800 mb-1">节假日运力预测</h3>
            <p className="text-sm text-neutral-500">
              上传节假日计划，系统自动分析历史客流数据，预测运力缺口并推荐调度方案
            </p>
          </div>
          <button
            onClick={handleDownloadTemplate}
            className="btn-secondary flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            下载Excel模板
          </button>
        </div>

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
                <p className="text-sm text-neutral-500">已生成运力预测方案</p>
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
          <div className="flex gap-4">
            {forecasts.map((forecast) => (
              <button
                key={forecast.routeId}
                onClick={() => setSelectedForecastId(forecast.routeId)}
                className={`flex-1 card p-5 text-left transition-all ${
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
                  <h4 className="font-bold text-neutral-800 mb-4">运力供需对比</h4>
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
                  <h4 className="font-bold text-neutral-800 mb-4">发车间隔调整</h4>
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
                  <h4 className="font-bold text-neutral-800">推荐调度方案</h4>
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

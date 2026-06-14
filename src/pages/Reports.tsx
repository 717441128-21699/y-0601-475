import { useState, useEffect } from 'react';
import ReactECharts from 'echarts-for-react';
import {
  FileText,
  Calendar,
  TrendingUp,
  TrendingDown,
  BarChart3,
  AlertTriangle,
  CheckCircle,
  Download,
  ChevronRight,
  Lightbulb,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import api from '../utils/api';
import type { WeeklyReport } from '../../shared/types';
import { formatPercent, formatDate, formatNumber } from '../utils/format';

const Reports = () => {
  const [reports, setReports] = useState<WeeklyReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<WeeklyReport | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get('/reports');
        const data = res.data.data;
        setReports(data);
        if (data.length > 0) {
          setSelectedReport(data[0]);
        }
      } catch (error) {
        console.error('Failed to fetch reports:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleDownload = async (reportId: string) => {
    try {
      const res = await api.get(`/reports/${reportId}/download`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = `运营报告_${reportId}.xlsx`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to download report:', error);
    }
  };

  const getTrendIcon = (value: number) => {
    return value >= 0 ? (
      <ArrowUpRight className="w-4 h-4 text-success-500" />
    ) : (
      <ArrowDownRight className="w-4 h-4 text-danger-500" />
    );
  };

  const getTrendColor = (value: number) => {
    return value >= 0 ? 'text-success-600' : 'text-danger-600';
  };

  const getOnTimeTrendOption = () => {
    if (!selectedReport) return {};

    return {
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderColor: '#e5e7eb',
        borderWidth: 1,
        textStyle: { color: '#374151' },
      },
      legend: {
        data: ['本周', '上周'],
        bottom: 0,
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        top: '10%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
        axisLine: { lineStyle: { color: '#e5e7eb' } },
        axisLabel: { color: '#6b7280' },
      },
      yAxis: {
        type: 'value',
        max: 100,
        axisLine: { lineStyle: { color: '#e5e7eb' } },
        axisLabel: {
          color: '#6b7280',
          formatter: '{value}%',
        },
        splitLine: { lineStyle: { color: '#f3f4f6' } },
      },
      series: [
        {
          name: '本周',
          type: 'line',
          data: [76.2, 78.5, 79.1, 77.8, 80.2, 79.5, 78.6],
          smooth: true,
          lineStyle: { color: '#165DFF', width: 3 },
          itemStyle: { color: '#165DFF' },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(22, 93, 255, 0.3)' },
                { offset: 1, color: 'rgba(22, 93, 255, 0.05)' },
              ],
            },
          },
        },
        {
          name: '上周',
          type: 'line',
          data: [73.1, 74.8, 75.2, 76.1, 75.8, 77.2, 75.4],
          smooth: true,
          lineStyle: { color: '#9ca3af', width: 2, type: 'dashed' },
          itemStyle: { color: '#9ca3af' },
        },
      ],
    };
  };

  const getPeakEventsOption = () => {
    if (!selectedReport) return {};

    return {
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderColor: '#e5e7eb',
        borderWidth: 1,
        textStyle: { color: '#374151' },
      },
      legend: {
        orient: 'vertical',
        right: '5%',
        top: 'center',
      },
      series: [
        {
          type: 'pie',
          radius: ['45%', '70%'],
          center: ['35%', '50%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 8,
            borderColor: '#fff',
            borderWidth: 2,
          },
          label: {
            show: false,
          },
          emphasis: {
            label: {
              show: true,
              fontSize: 14,
              fontWeight: 'bold',
            },
          },
          data: [
            { value: 8, name: '早高峰满载率超标', itemStyle: { color: '#F53F3F' } },
            { value: 5, name: '晚高峰满载率超标', itemStyle: { color: '#FF7D00' } },
            { value: 2, name: '准点率不达标', itemStyle: { color: '#165DFF' } },
          ],
        },
      ],
    };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-1 space-y-4">
          <h3 className="text-lg font-bold text-neutral-800 flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary-500" />
            周报列表
          </h3>
          {reports.map((report, index) => {
            const isSelected = selectedReport?.id === report.id;
            return (
              <div
                key={report.id}
                onClick={() => setSelectedReport(report)}
                className={`card p-4 cursor-pointer transition-all duration-200 animate-fade-in ${
                  isSelected ? 'ring-2 ring-primary-500 shadow-lg' : 'hover:shadow-md'
                }`}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-neutral-800">第 {index + 1} 周</span>
                  <div className="flex items-center gap-1 text-sm">
                    {getTrendIcon(report.onTimeRateYoY)}
                    <span className={getTrendColor(report.onTimeRateYoY)}>
                      {report.onTimeRateYoY >= 0 ? '+' : ''}
                      {formatPercent(report.onTimeRateYoY)}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm text-neutral-500 mb-3">
                  <Calendar className="w-4 h-4" />
                  {formatDate(report.weekStart)} ~ {formatDate(report.weekEnd)}
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs text-neutral-400">平均准点率</span>
                    <div className="text-lg font-bold text-primary-600">
                      {formatPercent(report.avgOnTimeRate)}
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-neutral-400" />
                </div>
              </div>
            );
          })}
        </div>

        <div className="col-span-2 space-y-6">
          {selectedReport ? (
            <>
              <div className="card p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-xl font-bold text-neutral-800 mb-1">
                      {selectedReport.city} 运营周报
                    </h3>
                    <p className="text-sm text-neutral-500 flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      {formatDate(selectedReport.weekStart)} ~ {formatDate(selectedReport.weekEnd)}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDownload(selectedReport.id)}
                    className="btn-primary flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    下载报告
                  </button>
                </div>

                <div className="grid grid-cols-5 gap-4">
                  <div className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-primary-600">平均准点率</span>
                      <TrendingUp className="w-4 h-4 text-primary-500" />
                    </div>
                    <div className="text-2xl font-bold text-primary-700">
                      {formatPercent(selectedReport.avgOnTimeRate)}
                    </div>
                    <div className="flex items-center gap-1 mt-1 text-sm">
                      {getTrendIcon(selectedReport.onTimeRateYoY)}
                      <span className={getTrendColor(selectedReport.onTimeRateYoY)}>
                        同比 {selectedReport.onTimeRateYoY >= 0 ? '+' : ''}
                        {formatPercent(selectedReport.onTimeRateYoY)}
                      </span>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-warning-50 to-warning-100 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-warning-600">平均满载率</span>
                      <BarChart3 className="w-4 h-4 text-warning-500" />
                    </div>
                    <div className="text-2xl font-bold text-warning-700">
                      {formatPercent(selectedReport.avgLoadFactor)}
                    </div>
                    <div className="text-xs text-warning-500 mt-1">客流压力适中</div>
                  </div>

                  <div className="bg-gradient-to-br from-danger-50 to-danger-100 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-danger-600">高峰事件</span>
                      <AlertTriangle className="w-4 h-4 text-danger-500" />
                    </div>
                    <div className="text-2xl font-bold text-danger-700">
                      {selectedReport.peakEvents}
                    </div>
                    <div className="text-xs text-danger-500 mt-1">需重点关注</div>
                  </div>

                  <div className="bg-gradient-to-br from-success-50 to-success-100 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-success-600">已解决预警</span>
                      <CheckCircle className="w-4 h-4 text-success-500" />
                    </div>
                    <div className="text-2xl font-bold text-success-700">
                      {selectedReport.alertsResolved}
                    </div>
                    <div className="text-xs text-success-500 mt-1">处理及时</div>
                  </div>

                  <div className="bg-gradient-to-br from-neutral-50 to-neutral-100 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-neutral-600">优化建议</span>
                      <Lightbulb className="w-4 h-4 text-neutral-500" />
                    </div>
                    <div className="text-2xl font-bold text-neutral-700">
                      {selectedReport.recommendations.length}
                    </div>
                    <div className="text-xs text-neutral-500 mt-1">条待落实</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="card p-6">
                  <h4 className="font-bold text-neutral-800 mb-4">准点率趋势对比</h4>
                  <ReactECharts
                    option={getOnTimeTrendOption()}
                    style={{ height: '280px' }}
                    notMerge={true}
                  />
                </div>

                <div className="card p-6">
                  <h4 className="font-bold text-neutral-800 mb-4">高峰事件分布</h4>
                  <ReactECharts
                    option={getPeakEventsOption()}
                    style={{ height: '280px' }}
                    notMerge={true}
                  />
                </div>
              </div>

              <div className="card p-6">
                <h4 className="font-bold text-neutral-800 mb-4 flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-warning-500" />
                  优化建议与排班推荐
                </h4>
                <div className="space-y-4">
                  {selectedReport.recommendations.map((rec, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-4 p-4 bg-warning-50 rounded-xl border border-warning-200 animate-fade-in"
                      style={{ animationDelay: `${index * 0.1}s` }}
                    >
                      <div className="w-8 h-8 rounded-full bg-warning-500 text-white flex items-center justify-center font-bold text-sm flex-shrink-0">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <p className="text-neutral-700">{rec}</p>
                      </div>
                      <button className="btn-secondary text-sm">查看详情</button>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="card p-12 text-center">
              <FileText className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
              <p className="text-neutral-500">选择左侧周报查看详情</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reports;

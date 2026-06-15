import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactECharts from 'echarts-for-react';
import {
  Bus,
  Users,
  Clock,
  Gauge,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  ChevronRight,
  MapPin,
} from 'lucide-react';
import api from '../utils/api';
import type { CoreMetrics, RankingItem, HeatmapPoint } from '../../shared/types';
import { formatNumber, formatPercent } from '../utils/format';
import { useAppStore } from '../store/useAppStore';
import { useAuthStore } from '../store/useAuthStore';

const Dashboard = () => {
  const navigate = useNavigate();
  const { selectedCity } = useAppStore();
  const { user } = useAuthStore();
  const [metrics, setMetrics] = useState<CoreMetrics | null>(null);
  const [onTimeRanking, setOnTimeRanking] = useState<RankingItem[]>([]);
  const [loadFactorRanking, setLoadFactorRanking] = useState<RankingItem[]>([]);
  const [heatmapData, setHeatmapData] = useState<HeatmapPoint[]>([]);
  const [activeTab, setActiveTab] = useState<'on_time' | 'load_factor'>('on_time');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (selectedCity) params.append('city', selectedCity);
        if (user?.district && user.role !== 'bureau_admin') {
          params.append('district', user.district);
        }

        const [metricsRes, onTimeRes, loadFactorRes, heatmapRes] = await Promise.all([
          api.get(`/dashboard/metrics?${params.toString()}`),
          api.get(`/dashboard/routes/ranking?type=on_time&${params.toString()}`),
          api.get(`/dashboard/routes/ranking?type=load_factor&${params.toString()}`),
          api.get(`/dashboard/heatmap?${params.toString()}`),
        ]);

        setMetrics(metricsRes.data.data);
        setOnTimeRanking(onTimeRes.data.data);
        setLoadFactorRanking(loadFactorRes.data.data);
        setHeatmapData(heatmapRes.data.data);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedCity, user]);

  const metricCards = metrics ? [
    {
      title: '在营车辆',
      value: formatNumber(metrics.activeVehicles),
      unit: '辆',
      icon: Bus,
      gradient: 'from-primary-500 to-primary-600',
      trend: 3.2,
    },
    {
      title: '今日客流',
      value: formatNumber(metrics.totalPassengers),
      unit: '人次',
      icon: Users,
      gradient: 'from-success-500 to-success-600',
      trend: 5.8,
    },
    {
      title: '平均准点率',
      value: formatPercent(metrics.avgOnTimeRate),
      unit: '',
      icon: Clock,
      gradient: 'from-warning-500 to-warning-600',
      trend: -2.1,
      threshold: 75,
      currentValue: metrics.avgOnTimeRate,
    },
    {
      title: '平均满载率',
      value: formatPercent(metrics.avgLoadFactor),
      unit: '',
      icon: Gauge,
      gradient: 'from-purple-500 to-purple-600',
      trend: 4.3,
      threshold: 100,
      currentValue: metrics.avgLoadFactor,
    },
    {
      title: '待处理预警',
      value: metrics.alertCount,
      unit: '条',
      icon: AlertTriangle,
      gradient: 'from-danger-500 to-danger-600',
      trend: 12.5,
    },
  ] : [];

  const cityCenters: Record<string, [number, number]> = {
    '北京市': [116.4074, 39.9042],
    '上海市': [121.4737, 31.2304],
    '广州市': [113.2644, 23.1291],
    '深圳市': [114.0579, 22.5431],
    '杭州市': [120.1551, 30.2741],
    '成都市': [104.0665, 30.5728],
  };

  const heatmapOption = {
    tooltip: {
      trigger: 'item',
      formatter: (params: any) => {
        const data = params.data;
        return `${data.name}<br/>客流量: ${formatNumber(data.value[2])}`;
      },
    },
    visualMap: {
      show: true,
      min: 0,
      max: 10000,
      left: 'right',
      top: 'center',
      calculable: true,
      inRange: {
        color: ['#50a3ba', '#eac736', '#d94e5d'],
      },
    },
    series: [
      {
        name: '客流热力图',
        type: 'scatter',
        coordinateSystem: 'geo',
        data: heatmapData.map((item) => ({
          name: item.stationName,
          value: [item.lng, item.lat, item.value],
        })),
        symbolSize: (val: number[]) => Math.max(10, val[2] / 500),
        encode: {
          value: 2,
        },
      },
    ],
    geo: {
      map: 'china',
      roam: true,
      center: cityCenters[selectedCity] || [116.4074, 39.9042],
      zoom: 10,
      label: {
        show: false,
      },
      itemStyle: {
        areaColor: '#f5f5f5',
        borderColor: '#999',
      },
      emphasis: {
        itemStyle: {
          areaColor: '#e0e0e0',
        },
      },
    },
  };

  const trendChartOption = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['准点率', '满载率'],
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
      boundaryGap: false,
      data: ['06-08', '06-09', '06-10', '06-11', '06-12', '06-13', '06-14'],
    },
    yAxis: {
      type: 'value',
      max: 120,
      axisLabel: {
        formatter: '{value}%',
      },
    },
    series: [
      {
        name: '准点率',
        type: 'line',
        smooth: true,
        data: [76.5, 75.8, 74.2, 73.5, 72.8, 77.1, 78.6],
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
              { offset: 1, color: 'rgba(22, 93, 255, 0)' },
            ],
          },
        },
      },
      {
        name: '满载率',
        type: 'line',
        smooth: true,
        data: [82.3, 83.5, 85.1, 84.8, 86.2, 85.5, 84.2],
        itemStyle: { color: '#FF7D00' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(255, 125, 0, 0.3)' },
              { offset: 1, color: 'rgba(255, 125, 0, 0)' },
            ],
          },
        },
      },
    ],
  };

  const currentRanking = activeTab === 'on_time' ? onTimeRanking : loadFactorRanking;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-5 gap-4">
        {metricCards.map((card, index) => (
          <div
            key={index}
            className={`metric-card bg-gradient-to-br ${card.gradient} animate-fade-in`}
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <card.icon className="w-5 h-5" />
              </div>
              <div className={`flex items-center gap-1 text-sm ${card.trend >= 0 ? 'text-white/90' : 'text-red-200'}`}>
                {card.trend >= 0 ? (
                  <TrendingUp className="w-4 h-4" />
                ) : (
                  <TrendingDown className="w-4 h-4" />
                )}
                <span>{Math.abs(card.trend)}%</span>
              </div>
            </div>
            <div className="text-2xl font-bold mb-1">
              {card.value}
              <span className="text-sm font-normal ml-1">{card.unit}</span>
            </div>
            <div className="text-sm text-white/80">{card.title}</div>
            {card.threshold !== undefined && (
              <div className="mt-2 text-xs text-white/70">
                阈值: {card.threshold}%
                {card.currentValue < card.threshold && activeTab === 'on_time' && (
                  <span className="ml-2 text-red-200 font-medium">偏低</span>
                )}
                {card.currentValue > card.threshold && activeTab === 'load_factor' && (
                  <span className="ml-2 text-red-200 font-medium">超标</span>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-neutral-800">客流热力图 - {selectedCity}</h3>
            <div className="flex items-center gap-2 text-sm text-neutral-500">
              <MapPin className="w-4 h-4" />
              <span>实时客流分布</span>
            </div>
          </div>
          <div className="h-96 bg-neutral-50 rounded-lg">
            <ReactECharts
              key={`heatmap-${selectedCity}`}
              option={heatmapOption}
              style={{ height: '100%' }}
              notMerge={true}
            />
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-neutral-800">线路排名 - {selectedCity}</h3>
            <div className="flex bg-neutral-100 rounded-lg p-1">
              <button
                onClick={() => setActiveTab('on_time')}
                className={`px-3 py-1 text-xs rounded-md transition-all ${
                  activeTab === 'on_time'
                    ? 'bg-white text-primary-600 shadow-sm'
                    : 'text-neutral-500 hover:text-neutral-700'
                }`}
              >
                准点率
              </button>
              <button
                onClick={() => setActiveTab('load_factor')}
                className={`px-3 py-1 text-xs rounded-md transition-all ${
                  activeTab === 'load_factor'
                    ? 'bg-white text-primary-600 shadow-sm'
                    : 'text-neutral-500 hover:text-neutral-700'
                }`}
              >
                满载率
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {currentRanking.slice(0, 6).map((item) => (
              <div
                key={item.id}
                onClick={() => navigate(`/routes/${item.id}`)}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-neutral-50 cursor-pointer transition-colors group"
              >
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                    item.rank === 1
                      ? 'bg-yellow-500 text-white'
                      : item.rank === 2
                      ? 'bg-neutral-400 text-white'
                      : item.rank === 3
                      ? 'bg-orange-400 text-white'
                      : 'bg-neutral-200 text-neutral-600'
                  }`}
                >
                  {item.rank}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-neutral-800 group-hover:text-primary-600">
                      {item.name}
                    </span>
                    <span className="text-sm font-bold text-neutral-700">
                      {formatPercent(item.value)}
                    </span>
                  </div>
                  <div className="h-1.5 bg-neutral-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        activeTab === 'on_time' ? 'bg-primary-500' : 'bg-warning-500'
                      }`}
                      style={{ width: `${Math.min(item.value, 100)}%` }}
                    ></div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-neutral-400 group-hover:text-primary-500 transition-colors" />
              </div>
            ))}
          </div>

          <button
            onClick={() => navigate('/routes')}
            className="w-full mt-4 text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            查看全部线路 →
          </button>
        </div>
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-neutral-800">近7天趋势分析 - {selectedCity}</h3>
          <div className="flex items-center gap-4 text-sm text-neutral-500">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-primary-500"></span>
              <span>准点率</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-warning-500"></span>
              <span>满载率</span>
            </div>
          </div>
        </div>
        <div className="h-72">
          <ReactECharts option={trendChartOption} style={{ height: '100%' }} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

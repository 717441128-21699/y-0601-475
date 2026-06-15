import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactECharts from 'echarts-for-react';
import {
  ArrowLeft,
  Bus,
  Clock,
  Gauge,
  MapPin,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Users,
  Navigation,
  Info,
} from 'lucide-react';
import api from '../utils/api';
import type { Route, Station, PassengerFlow, ODEntry, VehicleGPS } from '../../shared/types';
import { formatPercent, formatNumber, formatDateTime } from '../utils/format';

const RouteDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [route, setRoute] = useState<Route | null>(null);
  const [stations, setStations] = useState<Station[]>([]);
  const [passengerFlow, setPassengerFlow] = useState<PassengerFlow[]>([]);
  const [odMatrix, setOdMatrix] = useState<ODEntry[]>([]);
  const [vehicles, setVehicles] = useState<VehicleGPS[]>([]);
  const [activeTab, setActiveTab] = useState<'passenger' | 'onTime' | 'od' | 'vehicles'>('passenger');
  const [selectedStation, setSelectedStation] = useState<string>('');
  const [highlightedStation, setHighlightedStation] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [passengerLoading, setPassengerLoading] = useState(false);

  useEffect(() => {
    const fetchRouteData = async () => {
      if (!id) return;

      setLoading(true);
      setForbidden(false);
      setRoute(null);
      setStations([]);
      setPassengerFlow([]);
      setOdMatrix([]);
      setVehicles([]);
      setSelectedStation('');
      setHighlightedStation('');

      try {
        const [routeRes, stationsRes, odRes, vehiclesRes] = await Promise.all([
          api.get(`/routes/${id}`),
          api.get(`/routes/${id}/stations`),
          api.get(`/routes/${id}/od-matrix`),
          api.get(`/routes/${id}/vehicles`),
        ]);

        setRoute(routeRes.data.data);
        setStations(stationsRes.data.data);
        setOdMatrix(odRes.data.data);
        setVehicles(vehiclesRes.data.data);

        if (stationsRes.data.data.length > 0) {
          setSelectedStation(stationsRes.data.data[0].id);
        }
      } catch (error: any) {
        console.error('Failed to fetch route detail:', error);
        if (error.response?.status === 403) {
          setForbidden(true);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchRouteData();
  }, [id]);

  useEffect(() => {
    const fetchPassengerFlow = async () => {
      if (!id || !selectedStation) return;

      setPassengerLoading(true);
      try {
        const flowRes = await api.get(`/routes/${id}/passenger-flow`, {
          params: { stationId: selectedStation },
        });
        setPassengerFlow(flowRes.data.data);
      } catch (error: any) {
        console.error('Failed to fetch passenger flow:', error);
        if (error.response?.status === 403) {
          setForbidden(true);
        }
      } finally {
        setPassengerLoading(false);
      }
    };

    fetchPassengerFlow();
  }, [id, selectedStation]);

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'normal':
        return { label: '正常', className: 'status-badge status-normal' };
      case 'alert':
        return { label: '预警', className: 'status-badge status-alert' };
      case 'critical':
        return { label: '严重', className: 'status-badge status-critical' };
      default:
        return { label: status, className: 'status-badge' };
    }
  };

  const getVehicleStatusConfig = (speed: number) => {
    if (speed <= 10) {
      return { label: '减速中', className: 'bg-warning-50 text-warning-600', dotColor: 'bg-warning-500' };
    } else if (speed <= 20) {
      return { label: '即将到站', className: 'bg-info-50 text-info-600', dotColor: 'bg-info-500' };
    }
    return { label: '正常行驶', className: 'bg-success-50 text-success-600', dotColor: 'bg-success-500' };
  };

  const stationNames = useMemo(() => stations.map(s => s.name), [stations]);

  const vehiclesWithPosition = useMemo(() => {
    return vehicles.map(v => {
      const stationIndex = stations.findIndex(s => s.name === v.nextStation);
      let position = 0;
      if (stationIndex > 0) {
        const seed = v.vehicleId.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
        const progress = 0.3 + ((seed % 100) / 100) * 0.6;
        position = Math.max(0, Math.min(stationIndex - 1 + progress, stations.length - 1));
      }
      const seed = v.vehicleId.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
      const distanceToNext = 50 + (seed % 450);
      return {
        ...v,
        position,
        distanceToNext,
        status: getVehicleStatusConfig(v.speed),
      };
    });
  }, [vehicles, stations]);

  const passengerChartOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
    },
    legend: {
      data: ['上车人数', '下车人数'],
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
      data: passengerFlow.map((f) => `${f.hour}:00`),
    },
    yAxis: {
      type: 'value',
      name: '人次',
    },
    series: [
      {
        name: '上车人数',
        type: 'bar',
        data: passengerFlow.map((f) => f.inbound),
        itemStyle: { color: '#165DFF' },
      },
      {
        name: '下车人数',
        type: 'bar',
        data: passengerFlow.map((f) => f.outbound),
        itemStyle: { color: '#36CFC9' },
      },
    ],
  };

  const onTimeChartOption = {
    tooltip: {
      trigger: 'axis',
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: ['06-08', '06-09', '06-10', '06-11', '06-12', '06-13', '06-14'],
    },
    yAxis: {
      type: 'value',
      name: '准点率',
      max: 100,
      axisLabel: {
        formatter: '{value}%',
      },
    },
    series: [
      {
        name: '准点率',
        type: 'line',
        smooth: true,
        data: [78.5, 76.2, 74.8, 73.5, 72.8, 71.5, 72.5],
        markLine: {
          silent: true,
          lineStyle: {
            color: '#F53F3F',
            type: 'dashed',
          },
          data: [{ yAxis: 75, name: '预警阈值' }],
        },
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
    ],
  };

  const odChartOption = useMemo(() => {
    const xData = stationNames;
    const yData = stationNames;
    const data: any[] = [];

    xData.forEach((origin) => {
      yData.forEach((dest) => {
        const entry = odMatrix.find((od) => od.origin === origin && od.destination === dest);
        if (entry) {
          const isHighlighted =
            highlightedStation === origin || highlightedStation === dest;
          data.push([
            origin,
            dest,
            entry.count,
            {
              itemStyle: isHighlighted
                ? {
                    borderColor: '#F53F3F',
                    borderWidth: 2,
                    shadowBlur: 8,
                    shadowColor: 'rgba(245, 63, 63, 0.4)',
                  }
                : undefined,
            },
          ]);
        } else if (origin !== dest) {
          data.push([origin, dest, 0]);
        }
      });
    });

    return {
      tooltip: {
        formatter: (params: any) => {
          if (params.data[2] === 0) {
            return `${params.data[0]} → ${params.data[1]}<br/>暂无客流数据`;
          }
          return `${params.data[0]} → ${params.data[1]}<br/>客流: ${formatNumber(params.data[2])}人次`;
        },
      },
      visualMap: {
        min: 0,
        max: 1000,
        calculable: true,
        orient: 'horizontal',
        left: 'center',
        bottom: '2%',
        inRange: {
          color: ['#F7F8FA', '#E8F3FF', '#165DFF'],
        },
      },
      series: [
        {
          type: 'heatmap',
          data: data,
          label: {
            show: true,
            fontSize: 9,
            formatter: (params: any) => {
              return params.value[2] > 0 ? formatNumber(params.value[2]) : '';
            },
          },
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowColor: 'rgba(0, 0, 0, 0.5)',
            },
          },
        },
      ],
      xAxis: {
        type: 'category',
        data: xData,
        splitArea: { show: true },
        axisLabel: {
          interval: 0,
          rotate: 45,
          fontSize: 10,
          formatter: (value: string) => {
            return highlightedStation === value
              ? `{highlight|${value}}`
              : value;
          },
          rich: {
            highlight: {
              color: '#F53F3F',
              fontWeight: 'bold',
            },
          },
        },
      },
      yAxis: {
        type: 'category',
        data: yData,
        splitArea: { show: true },
        axisLabel: {
          fontSize: 10,
          formatter: (value: string) => {
            return highlightedStation === value
              ? `{highlight|${value}}`
              : value;
          },
          rich: {
            highlight: {
              color: '#F53F3F',
              fontWeight: 'bold',
            },
          },
        },
      },
      grid: {
        left: '12%',
        right: '5%',
        top: '5%',
        bottom: '18%',
      },
    };
  }, [stationNames, odMatrix, highlightedStation]);

  const onOdChartClick = (params: any) => {
    if (params.componentType === 'xAxis' || params.componentType === 'yAxis') {
      const clickedName = params.value;
      setHighlightedStation((prev) => (prev === clickedName ? '' : clickedName));
    } else if (params.componentType === 'series') {
      const origin = params.data[0];
      const dest = params.data[1];
      if (highlightedStation === origin || highlightedStation === dest) {
        setHighlightedStation('');
      } else {
        setHighlightedStation(origin);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
      </div>
    );
  }

  if (forbidden) {
    return (
      <div className="card p-12 text-center">
        <AlertTriangle className="w-16 h-16 text-danger-500 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-neutral-800 mb-2">您无权访问该线路数据</h3>
        <p className="text-neutral-500 mb-6">请联系管理员获取访问权限或返回线路列表</p>
        <button onClick={() => navigate('/routes')} className="btn-primary">
          <div className="flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            <span>返回线路列表</span>
          </div>
        </button>
      </div>
    );
  }

  if (!route) {
    return (
      <div className="card p-12 text-center">
        <AlertTriangle className="w-16 h-16 text-warning-500 mx-auto mb-4" />
        <p className="text-neutral-500">线路不存在</p>
        <button onClick={() => navigate('/routes')} className="btn-primary mt-4">
          返回线路列表
        </button>
      </div>
    );
  }

  const statusConfig = getStatusConfig(route.status);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/routes')}
          className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-neutral-600" />
        </button>
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-neutral-800">{route.name}</h2>
            <span className={`${statusConfig.className}`}>{statusConfig.label}</span>
            <span className="text-sm text-neutral-400">{route.code}</span>
          </div>
          <div className="flex items-center gap-4 mt-1 text-sm text-neutral-500">
            <span className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              {route.city} {route.district}
            </span>
            <span className="flex items-center gap-1">
              <Bus className="w-4 h-4" />
              {route.operator}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="card p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-primary-50 rounded-lg">
              <Bus className="w-5 h-5 text-primary-500" />
            </div>
            <span className="text-sm text-neutral-500">运营车辆</span>
          </div>
          <div className="text-2xl font-bold text-neutral-800">
            {route.vehicleCount} <span className="text-sm font-normal text-neutral-500">辆</span>
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-success-50 rounded-lg">
              <MapPin className="w-5 h-5 text-success-500" />
            </div>
            <span className="text-sm text-neutral-500">途经站点</span>
          </div>
          <div className="text-2xl font-bold text-neutral-800">
            {route.stationCount} <span className="text-sm font-normal text-neutral-500">个</span>
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-warning-50 rounded-lg">
              <Clock className="w-5 h-5 text-warning-500" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-neutral-500">平均准点率</span>
              {route.onTimeRate >= 75 ? (
                <TrendingUp className="w-4 h-4 text-success-500" />
              ) : (
                <TrendingDown className="w-4 h-4 text-danger-500" />
              )}
            </div>
          </div>
          <div
            className={`text-2xl font-bold ${
              route.onTimeRate >= 75 ? 'text-success-600' : 'text-warning-600'
            }`}
          >
            {formatPercent(route.onTimeRate)}
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-danger-50 rounded-lg">
              <Gauge className="w-5 h-5 text-danger-500" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-neutral-500">平均满载率</span>
              {route.loadFactor <= 100 ? (
                <TrendingDown className="w-4 h-4 text-success-500" />
              ) : (
                <TrendingUp className="w-4 h-4 text-danger-500" />
              )}
            </div>
          </div>
          <div
            className={`text-2xl font-bold ${
              route.loadFactor <= 100 ? 'text-success-600' : 'text-danger-600'
            }`}
          >
            {formatPercent(route.loadFactor)}
          </div>
        </div>
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-neutral-800">途经站点</h3>
          <div className="flex items-center gap-2 text-sm text-neutral-500">
            <Users className="w-4 h-4" />
            <span>选择站点查看客流趋势</span>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
          {stations.map((station) => (
            <button
              key={station.id}
              onClick={() => setSelectedStation(station.id)}
              className={`flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                selectedStation === station.id
                  ? 'bg-primary-500 text-white shadow-md'
                  : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs">
                  {station.sequence}
                </span>
                <span>{station.name}</span>
              </div>
            </button>
          ))}
        </div>

        {selectedStation && (
          <div className="grid grid-cols-3 gap-4 p-4 bg-neutral-50 rounded-lg">
            <div>
              <p className="text-xs text-neutral-500 mb-1">今日客流</p>
              <p className="text-xl font-bold text-neutral-800">
                {formatNumber(stations.find((s) => s.id === selectedStation)?.passengerFlow || 0)} 人次
              </p>
            </div>
            <div>
              <p className="text-xs text-neutral-500 mb-1">平均候车时间</p>
              <p className="text-xl font-bold text-neutral-800">
                {stations.find((s) => s.id === selectedStation)?.avgWaitTime || 0} 分钟
              </p>
            </div>
            <div>
              <p className="text-xs text-neutral-500 mb-1">数据更新时间</p>
              <p className="text-xl font-bold text-neutral-800">{formatDateTime(new Date())}</p>
            </div>
          </div>
        )}
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-neutral-800">在途车辆分布</h3>
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-success-500"></span>
              <span className="text-neutral-500">正常行驶</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-info-500"></span>
              <span className="text-neutral-500">即将到站</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-warning-500"></span>
              <span className="text-neutral-500">减速中</span>
            </div>
          </div>
        </div>

        <div className="relative mb-6 px-8">
          <div className="relative h-16">
            <div className="absolute top-1/2 left-0 right-0 h-2 bg-neutral-200 rounded-full -translate-y-1/2"></div>
            {stations.map((station, idx) => {
              const leftPercent = stations.length > 1
                ? (idx / (stations.length - 1)) * 100
                : 50;
              return (
                <div
                  key={station.id}
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex flex-col items-center"
                  style={{ left: `${leftPercent}%` }}
                >
                  <div className="w-4 h-4 rounded-full bg-primary-500 border-2 border-white shadow-sm"></div>
                  <div className="mt-2 text-xs text-neutral-500 whitespace-nowrap max-w-16 truncate">
                    {station.name}
                  </div>
                </div>
              );
            })}
            {vehiclesWithPosition.map((vehicle) => {
              const leftPercent = stations.length > 1
                ? (vehicle.position / (stations.length - 1)) * 100
                : 50;
              return (
                <div
                  key={vehicle.vehicleId}
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 z-10"
                  style={{ left: `${leftPercent}%` }}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shadow-lg border-2 border-white ${
                      vehicle.speed <= 10
                        ? 'bg-warning-500'
                        : vehicle.speed <= 20
                        ? 'bg-info-500'
                        : 'bg-success-500'
                    }`}
                    title={`${vehicle.vehicleId} - ${vehicle.speed}km/h`}
                  >
                    <Bus className="w-4 h-4 text-white" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {vehiclesWithPosition.map((vehicle) => {
            const nextStationIdx = stations.findIndex(s => s.name === vehicle.nextStation);
            const prevStationIdx = Math.max(0, nextStationIdx - 1);
            return (
              <div
                key={vehicle.vehicleId}
                className="p-3 border border-neutral-200 rounded-lg hover:border-primary-300 hover:shadow-sm transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-neutral-800">
                    {vehicle.vehicleId.split('-').slice(-2).join('-')}
                  </span>
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${vehicle.status.className}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${vehicle.status.dotColor}`}></span>
                    {vehicle.status.label}
                  </span>
                </div>
                <div className="space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-500 flex items-center gap-1">
                      <Gauge className="w-3 h-3" />
                      速度
                    </span>
                    <span className="font-medium text-neutral-700">{vehicle.speed} km/h</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-500 flex items-center gap-1">
                      <Navigation className="w-3 h-3" />
                      下一站
                    </span>
                    <span className="font-medium text-neutral-700 truncate max-w-24" title={vehicle.nextStation}>
                      {vehicle.nextStation}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-500 flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      位置
                    </span>
                    <span className="font-medium text-neutral-700">
                      {stations[prevStationIdx]?.name || '-'} → {vehicle.nextStation}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-500">距下一站</span>
                    <span className="font-medium text-neutral-700">{vehicle.distanceToNext} m</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-neutral-800">数据分析</h3>
          <div className="flex bg-neutral-100 rounded-lg p-1">
            <button
              onClick={() => setActiveTab('passenger')}
              className={`px-4 py-1.5 text-sm rounded-md transition-all ${
                activeTab === 'passenger'
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-700'
              }`}
            >
              客流趋势
            </button>
            <button
              onClick={() => setActiveTab('onTime')}
              className={`px-4 py-1.5 text-sm rounded-md transition-all ${
                activeTab === 'onTime'
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-700'
              }`}
            >
              准点分析
            </button>
            <button
              onClick={() => setActiveTab('od')}
              className={`px-4 py-1.5 text-sm rounded-md transition-all ${
                activeTab === 'od'
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-700'
              }`}
            >
              OD分析
            </button>
          </div>
        </div>

        {activeTab === 'od' && (
          <div className="flex items-center gap-2 mb-3 px-1">
            <Info className="w-4 h-4 text-primary-500" />
            <span className="text-sm text-neutral-500">点击站点名突出对应客流关系</span>
            {highlightedStation && (
              <button
                onClick={() => setHighlightedStation('')}
                className="ml-auto text-xs text-primary-600 hover:text-primary-700 underline"
              >
                清除高亮
              </button>
            )}
          </div>
        )}

        <div className="h-80">
          {activeTab === 'passenger' && (
            passengerLoading ? (
              <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent"></div>
              </div>
            ) : (
              <ReactECharts option={passengerChartOption} style={{ height: '100%' }} />
            )
          )}
          {activeTab === 'onTime' && (
            <ReactECharts option={onTimeChartOption} style={{ height: '100%' }} />
          )}
          {activeTab === 'od' && (
            <ReactECharts
              option={odChartOption}
              style={{ height: '100%' }}
              onEvents={{
                click: onOdChartClick,
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default RouteDetail;

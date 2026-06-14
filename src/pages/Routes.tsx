import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Filter,
  ChevronRight,
  AlertTriangle,
  CheckCircle,
  XCircle,
  MapPin,
  Bus,
  Clock,
  Gauge,
} from 'lucide-react';
import api from '../utils/api';
import type { Route } from '../../shared/types';
import { formatPercent, getAlertStatusLabel } from '../utils/format';

const Routes = () => {
  const navigate = useNavigate();
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    city: '',
    district: '',
    status: '',
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const params = new URLSearchParams();
        if (filters.city) params.append('city', filters.city);
        if (filters.district) params.append('district', filters.district);
        if (filters.status) params.append('status', filters.status);

        const res = await api.get(`/routes?${params.toString()}`);
        setRoutes(res.data.data);
      } catch (error) {
        console.error('Failed to fetch routes:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [filters]);

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'normal':
        return {
          label: '正常',
          className: 'status-badge status-normal',
          icon: CheckCircle,
        };
      case 'alert':
        return {
          label: '预警',
          className: 'status-badge status-alert',
          icon: AlertTriangle,
        };
      case 'critical':
        return {
          label: '严重',
          className: 'status-badge status-critical',
          icon: XCircle,
        };
      default:
        return {
          label: status,
          className: 'status-badge',
          icon: CheckCircle,
        };
    }
  };

  const cities = ['北京市', '上海市', '广州市', '深圳市'];
  const districts = ['朝阳区', '海淀区', '东城区', '西城区', '丰台区'];
  const statuses = [
    { value: 'normal', label: '正常' },
    { value: 'alert', label: '预警' },
    { value: 'critical', label: '严重' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="card p-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-neutral-600">
            <Filter className="w-5 h-5" />
            <span className="font-medium">筛选条件</span>
          </div>
          <div className="flex-1 flex items-center gap-4">
            <select
              value={filters.city}
              onChange={(e) => setFilters({ ...filters, city: e.target.value })}
              className="input-field w-40"
            >
              <option value="">全部城市</option>
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
            <select
              value={filters.district}
              onChange={(e) => setFilters({ ...filters, district: e.target.value })}
              className="input-field w-40"
            >
              <option value="">全部区域</option>
              {districts.map((district) => (
                <option key={district} value={district}>
                  {district}
                </option>
              ))}
            </select>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="input-field w-40"
            >
              <option value="">全部状态</option>
              {statuses.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
            <button
              onClick={() => setFilters({ city: '', district: '', status: '' })}
              className="btn-secondary text-sm"
            >
              重置筛选
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {routes.map((route, index) => {
          const statusConfig = getStatusConfig(route.status);
          const StatusIcon = statusConfig.icon;

          return (
            <div
              key={route.id}
              onClick={() => navigate(`/routes/${route.id}`)}
              className="card p-5 cursor-pointer hover:shadow-md transition-all duration-200 group animate-fade-in"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-primary-50 rounded-xl flex items-center justify-center group-hover:bg-primary-100 transition-colors">
                    <Bus className="w-8 h-8 text-primary-500" />
                  </div>

                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-bold text-neutral-800 group-hover:text-primary-600 transition-colors">
                        {route.name}
                      </h3>
                      <span className={`${statusConfig.className}`}>
                        <StatusIcon className="w-3 h-3 mr-1" />
                        {statusConfig.label}
                      </span>
                      <span className="text-xs text-neutral-400">{route.code}</span>
                    </div>

                    <div className="flex items-center gap-6 text-sm text-neutral-500">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        <span>{route.city} {route.district}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Bus className="w-4 h-4" />
                        <span>{route.vehicleCount} 辆车</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        <span>{route.stationCount} 个站点</span>
                      </div>
                      <span className="text-neutral-300">|</span>
                      <span>{route.operator}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-8">
                  <div className="text-center">
                    <div className="flex items-center gap-1 mb-1">
                      <Clock className="w-4 h-4 text-neutral-400" />
                      <span className="text-xs text-neutral-500">准点率</span>
                    </div>
                    <div
                      className={`text-xl font-bold ${
                        route.onTimeRate >= 75 ? 'text-success-600' : 'text-warning-600'
                      }`}
                    >
                      {formatPercent(route.onTimeRate)}
                    </div>
                  </div>

                  <div className="text-center">
                    <div className="flex items-center gap-1 mb-1">
                      <Gauge className="w-4 h-4 text-neutral-400" />
                      <span className="text-xs text-neutral-500">满载率</span>
                    </div>
                    <div
                      className={`text-xl font-bold ${
                        route.loadFactor <= 100 ? 'text-success-600' : 'text-danger-600'
                      }`}
                    >
                      {formatPercent(route.loadFactor)}
                    </div>
                  </div>

                  <div className="w-32">
                    <div className="text-xs text-neutral-500 mb-1">准点率</div>
                    <div className="h-2 bg-neutral-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          route.onTimeRate >= 75 ? 'bg-success-500' : 'bg-warning-500'
                        }`}
                        style={{ width: `${route.onTimeRate}%` }}
                      ></div>
                    </div>
                  </div>

                  <ChevronRight className="w-5 h-5 text-neutral-400 group-hover:text-primary-500 group-hover:translate-x-1 transition-all" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {routes.length === 0 && (
        <div className="card p-12 text-center">
          <Bus className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
          <p className="text-neutral-500">暂无符合条件的线路数据</p>
        </div>
      )}
    </div>
  );
};

export default Routes;

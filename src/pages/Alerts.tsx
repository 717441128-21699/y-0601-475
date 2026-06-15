import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Clock,
  Gauge,
  Filter,
  CheckCircle,
  XCircle,
  Clock as ClockIcon,
  ChevronRight,
  User,
  Calendar,
  Send,
  Check,
  Zap,
  RefreshCw,
  Info,
} from 'lucide-react';
import api from '../utils/api';
import type { Alert, ApprovalStatus, AutoCheckResult } from '../../shared/types';
import { useAppStore } from '../store/useAppStore';
import { useAuthStore } from '../store/useAuthStore';
import {
  formatPercent,
  formatDateTime,
  getRemainingTime,
  getAlertTypeLabel,
  getAlertLevelLabel,
  getAlertStatusLabel,
  getApprovalRoleLabel,
} from '../utils/format';

const Alerts = () => {
  const navigate = useNavigate();
  const { selectedCity, selectedDistrict } = useAppStore();
  const { user } = useAuthStore();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [filters, setFilters] = useState({
    type: '',
    level: '',
    status: '',
  });
  const [approvalComment, setApprovalComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [autoChecking, setAutoChecking] = useState(false);
  const [autoCheckResult, setAutoCheckResult] = useState<AutoCheckResult | null>(null);

  const effectiveCity = useMemo(() => {
    if (user?.role === 'bureau_admin') {
      return selectedCity;
    }
    return user?.city || selectedCity;
  }, [user, selectedCity]);

  const effectiveDistrict = useMemo(() => {
    if (user?.role === 'bureau_admin') {
      return selectedDistrict;
    }
    if (user?.role === 'company_admin') {
      return user?.district || '';
    }
    return user?.district || selectedDistrict;
  }, [user, selectedDistrict]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.type) params.append('type', filters.type);
      if (filters.level) params.append('level', filters.level);
      if (filters.status) params.append('status', filters.status);
      if (effectiveCity) params.append('city', effectiveCity);
      if (effectiveDistrict) params.append('district', effectiveDistrict);

      const res = await api.get(`/alerts?${params.toString()}`);
      let data = res.data.data as Alert[];

      if (user && user.role !== 'bureau_admin') {
        data = data.filter((a) => {
          if (user.city && a.city && a.city !== user.city) return false;
          if (user.district && a.district && a.district !== user.district) return false;
          return true;
        });
      }

      setAlerts(data);
    } catch (error) {
      console.error('Failed to fetch alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [filters, effectiveCity, effectiveDistrict, user]);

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

  const roleOrder = ['dispatcher', 'company', 'bureau'];

  const isStepBlocked = (role: string, approvalFlow: Alert['approvalFlow']): boolean => {
    const currentIndex = roleOrder.indexOf(role);
    if (currentIndex <= 0) return false;
    const prevRole = roleOrder[currentIndex - 1];
    const prevStep = approvalFlow.find(s => s.role === prevRole);
    return !prevStep || prevStep.status !== 'approved';
  };

  const hasRejected = (approvalFlow: Alert['approvalFlow']): boolean => {
    return approvalFlow.some(s => s.status === 'rejected');
  };

  const getProgressText = (approvalFlow: Alert['approvalFlow']): string => {
    if (hasRejected(approvalFlow)) {
      return '审批流程已终止';
    }
    const allApproved = approvalFlow.every(s => s.status === 'approved');
    if (allApproved) {
      return '审批完成';
    }
    const dispatcher = approvalFlow.find(s => s.role === 'dispatcher');
    const company = approvalFlow.find(s => s.role === 'company');
    if (dispatcher?.status !== 'approved') {
      return '当前进度：等待调度员初审';
    }
    if (company?.status !== 'approved') {
      return '当前进度：等待公交公司复核';
    }
    return '当前进度：等待交通局批准';
  };

  const getProcessedSteps = (approvalFlow: Alert['approvalFlow']) => {
    return approvalFlow
      .filter(s => s.status !== 'pending' && s.approvedAt)
      .sort((a, b) => new Date(b.approvedAt).getTime() - new Date(a.approvedAt).getTime());
  };

  const handleAcknowledge = async (alertId: string) => {
    try {
      const res = await api.post(`/alerts/${alertId}/acknowledge`);
      const updatedAlert = res.data.data as Alert;
      setAlerts((prev) => prev.map((a) => (a.id === alertId ? updatedAlert : a)));
      setSelectedAlert((prev) => (prev && prev.id === alertId ? updatedAlert : prev));
    } catch (error) {
      console.error('Failed to acknowledge alert:', error);
    }
  };

  const handleApprove = async (alertId: string, status: ApprovalStatus) => {
    if (!approvalComment.trim()) {
      alert('请填写审批意见');
      return;
    }

    const userRole = getUserApprovalRole(user?.role);
    if (!userRole) {
      alert('当前用户无审批权限');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post(`/alerts/${alertId}/approve`, {
        role: userRole,
        status,
        comment: approvalComment,
      });

      const updatedAlert = res.data.data as Alert;
      setAlerts((prev) => prev.map((a) => (a.id === alertId ? updatedAlert : a)));
      setSelectedAlert((prev) => (prev && prev.id === alertId ? updatedAlert : prev));
      setApprovalComment('');
    } catch (error: any) {
      console.error('Failed to approve alert:', error);
      if (error?.response?.data?.message) {
        alert(error.response.data.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResolve = async (alertId: string) => {
    try {
      const res = await api.post(`/alerts/${alertId}/resolve`);
      const updatedAlert = res.data.data as Alert;
      setAlerts((prev) => prev.map((a) => (a.id === alertId ? updatedAlert : a)));
      setSelectedAlert((prev) => (prev && prev.id === alertId ? updatedAlert : prev));
    } catch (error) {
      console.error('Failed to resolve alert:', error);
    }
  };

  const handleAutoCheck = async () => {
    setAutoChecking(true);
    setAutoCheckResult(null);
    try {
      const params = new URLSearchParams();
      if (effectiveCity) params.append('city', effectiveCity);
      if (effectiveDistrict) params.append('district', effectiveDistrict);

      const res = await api.post(`/alerts/auto-check?${params.toString()}`);
      const result = res.data.data as AutoCheckResult;
      setAutoCheckResult(result);
      setAlerts(result.alerts);
    } catch (error) {
      console.error('Failed to auto-check alerts:', error);
    } finally {
      setAutoChecking(false);
    }
  };

  const getAlertTypeIcon = (type: string) => {
    return type === 'on_time' ? Clock : Gauge;
  };

  const getLevelColor = (level: number) => {
    return level === 1 ? 'warning' : 'danger';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'warning';
      case 'processing':
        return 'primary';
      case 'approved':
        return 'success';
      case 'resolved':
        return 'neutral';
      default:
        return 'neutral';
    }
  };

  const getApprovalStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <Check className="w-4 h-4 text-success-500" />;
      case 'rejected':
        return <XCircle className="w-4 h-4 text-danger-500" />;
      default:
        return <ClockIcon className="w-4 h-4 text-neutral-400" />;
    }
  };

  const types = [
    { value: 'on_time', label: '准点率预警' },
    { value: 'load_factor', label: '满载率预警' },
  ];

  const levels = [
    { value: '1', label: '一级预警' },
    { value: '2', label: '二级预警' },
  ];

  const statuses = [
    { value: 'pending', label: '待处理' },
    { value: 'processing', label: '处理中' },
    { value: 'approved', label: '已通过' },
    { value: 'resolved', label: '已解决' },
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
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value })}
              className="input-field w-40"
            >
              <option value="">全部类型</option>
              {types.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            <select
              value={filters.level}
              onChange={(e) => setFilters({ ...filters, level: e.target.value })}
              className="input-field w-40"
            >
              <option value="">全部级别</option>
              {levels.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </select>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="input-field w-40"
            >
              <option value="">全部状态</option>
              {statuses.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
            <button
              onClick={() => setFilters({ type: '', level: '', status: '' })}
              className="btn-secondary text-sm"
            >
              重置筛选
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleAutoCheck}
              disabled={autoChecking}
              className="btn-primary flex items-center gap-2"
            >
              {autoChecking ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Zap className="w-4 h-4" />
              )}
              自动检测预警
            </button>
          </div>
        </div>
        {user && user.role !== 'bureau_admin' && (
          <div className="mt-3 flex items-center gap-2 text-sm text-neutral-500">
            <Info className="w-4 h-4" />
            <span>
              当前权限范围：{user.city}
              {user.district ? ` · ${user.district}` : ''}
            </span>
          </div>
        )}
        {autoCheckResult && (
          <div className="mt-3 p-3 bg-primary-50 border border-primary-200 rounded-lg">
            <div className="flex items-center gap-2 text-sm text-primary-700">
              <CheckCircle className="w-4 h-4" />
              <span className="font-medium">自动检测完成</span>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-4 text-sm">
              <div>
                <span className="text-neutral-500">扫描线路数：</span>
                <span className="font-medium text-neutral-800">{autoCheckResult.totalScanned}</span>
              </div>
              <div>
                <span className="text-neutral-500">新增预警：</span>
                <span className="font-medium text-warning-600">{autoCheckResult.newAlerts}</span>
              </div>
              <div>
                <span className="text-neutral-500">升级为二级：</span>
                <span className="font-medium text-danger-600">{autoCheckResult.upgradedAlerts}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-5 gap-4">
        {statuses.map((status) => {
          const count = alerts.filter((a) => a.status === status.value).length;
          return (
            <div key={status.value} className="card p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-neutral-500">{status.label}</span>
                <AlertTriangle className="w-4 h-4 text-neutral-400" />
              </div>
              <div className="text-2xl font-bold text-neutral-800">{count}</div>
            </div>
          );
        })}
        <div className="card p-4 bg-gradient-to-br from-danger-50 to-danger-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-danger-600">二级预警</span>
            <AlertTriangle className="w-4 h-4 text-danger-500" />
          </div>
          <div className="text-2xl font-bold text-danger-700">
            {alerts.filter((a) => a.level === 2).length}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-neutral-800">预警列表</h3>
          {alerts.map((alert, index) => {
            const TypeIcon = getAlertTypeIcon(alert.type);
            const levelColor = getLevelColor(alert.level);
            const isSelected = selectedAlert?.id === alert.id;
            const isLevel2 = alert.level === 2;

            return (
              <div
                key={alert.id}
                onClick={() => setSelectedAlert(alert)}
                className={`card p-4 cursor-pointer transition-all duration-200 animate-fade-in ${
                  isSelected ? 'ring-2 ring-primary-500 shadow-lg' : 'hover:shadow-md'
                } ${isLevel2 ? 'border-l-4 border-l-danger-500' : 'border-l-4 border-l-warning-400'}`}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`p-3 rounded-xl ${
                      isLevel2 ? 'bg-danger-50' : 'bg-warning-50'
                    }`}
                  >
                    <TypeIcon
                      className={`w-6 h-6 ${
                        isLevel2 ? 'text-danger-500' : 'text-warning-500'
                      }`}
                    />
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      <h4 className={`font-bold ${isLevel2 ? 'text-danger-800' : 'text-neutral-800'}`}>
                        {alert.routeName}
                      </h4>
                      <span
                        className={`status-badge ${
                          alert.status === 'pending'
                            ? 'status-alert'
                            : alert.status === 'processing'
                            ? 'bg-primary-50 text-primary-700'
                            : alert.status === 'approved'
                            ? 'status-normal'
                            : 'bg-neutral-100 text-neutral-600'
                        }`}
                      >
                        {getAlertStatusLabel(alert.status)}
                      </span>
                      {alert.approvalFlow.some(s => s.status === 'rejected') && (
                        <span className="status-badge bg-danger-50 text-danger-700 flex items-center gap-1">
                          <XCircle className="w-3 h-3" />
                          已驳回
                        </span>
                      )}
                      <span
                        className={`status-badge ${
                          isLevel2 ? 'status-critical' : 'status-alert'
                        }`}
                      >
                        {getAlertLevelLabel(alert.level)}
                      </span>
                      {alert.autoUpgraded && (
                        <span className="status-badge bg-gradient-to-r from-danger-500 to-warning-500 text-white flex items-center gap-1">
                          <Zap className="w-3 h-3" />
                          自动升级
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-4 text-sm text-neutral-500 mb-3 flex-wrap">
                      <span>{getAlertTypeLabel(alert.type)}</span>
                      {alert.type === 'on_time' && alert.consecutiveDays && alert.consecutiveDays > 0 && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          连续{alert.consecutiveDays}天不达标
                        </span>
                      )}
                      {alert.type === 'load_factor' && alert.peakPeriod && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {alert.peakPeriod}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {getRemainingTime(alert.deadline)}
                      </span>
                      {(alert.city || alert.district) && (
                        <span>
                          {alert.city}
                          {alert.district ? ` · ${alert.district}` : ''}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-6">
                      <div>
                        <span className="text-xs text-neutral-400">当前值</span>
                        <div
                          className={`text-lg font-bold ${
                            alert.type === 'on_time'
                              ? alert.metric < 75
                                ? isLevel2
                                  ? 'text-danger-600'
                                  : 'text-warning-600'
                                : 'text-success-600'
                              : alert.metric > 100
                              ? isLevel2
                                ? 'text-danger-600'
                                : 'text-warning-600'
                              : 'text-success-600'
                          }`}
                        >
                          {formatPercent(alert.metric)}
                        </div>
                      </div>
                      <div>
                        <span className="text-xs text-neutral-400">阈值</span>
                        <div className="text-lg font-bold text-neutral-600">
                          {formatPercent(alert.threshold)}
                        </div>
                      </div>
                      <div>
                        <span className="text-xs text-neutral-400">触发时间</span>
                        <div className="text-sm text-neutral-600">
                          {formatDateTime(alert.triggeredAt)}
                        </div>
                      </div>
                    </div>
                  </div>

                  <ChevronRight className="w-5 h-5 text-neutral-400" />
                </div>
              </div>
            );
          })}

          {alerts.length === 0 && (
            <div className="card p-12 text-center">
              <CheckCircle className="w-16 h-16 text-success-300 mx-auto mb-4" />
              <p className="text-neutral-500">暂无预警数据</p>
            </div>
          )}
        </div>

        <div>
          <h3 className="text-lg font-bold text-neutral-800 mb-4">预警详情</h3>
          {selectedAlert ? (
            <div className="card p-6 space-y-6">
              <div>
                <div className="flex items-center gap-3 mb-2 flex-wrap">
                  <h4
                    className={`text-xl font-bold ${
                      selectedAlert.level === 2 ? 'text-danger-800' : 'text-neutral-800'
                    }`}
                  >
                    {selectedAlert.routeName}
                  </h4>
                  <span
                    className={`status-badge ${
                      selectedAlert.status === 'pending'
                        ? 'status-alert'
                        : selectedAlert.status === 'processing'
                        ? 'bg-primary-50 text-primary-700'
                        : selectedAlert.status === 'approved'
                        ? 'status-normal'
                        : 'bg-neutral-100 text-neutral-600'
                    }`}
                  >
                    {getAlertStatusLabel(selectedAlert.status)}
                  </span>
                  {hasRejected(selectedAlert.approvalFlow) && (
                    <span className="status-badge bg-danger-50 text-danger-700 flex items-center gap-1">
                      <XCircle className="w-3 h-3" />
                      已驳回
                    </span>
                  )}
                  <span
                    className={`status-badge ${
                      selectedAlert.level === 2 ? 'status-critical' : 'status-alert'
                    }`}
                  >
                    {getAlertLevelLabel(selectedAlert.level)}
                  </span>
                </div>
                <p className="text-sm text-neutral-500 mb-3">
                  {getAlertTypeLabel(selectedAlert.type)} · 触发于{' '}
                  {formatDateTime(selectedAlert.triggeredAt)}
                </p>
                <div className="flex flex-wrap gap-3 mb-4">
                  {selectedAlert.type === 'on_time' && selectedAlert.consecutiveDays && selectedAlert.consecutiveDays > 0 && (
                    <span className="status-badge bg-warning-50 text-warning-700">
                      连续 {selectedAlert.consecutiveDays} 天不达标
                    </span>
                  )}
                  {selectedAlert.type === 'load_factor' && selectedAlert.peakPeriod && (
                    <span className="status-badge bg-warning-50 text-warning-700">
                      {selectedAlert.peakPeriod}
                    </span>
                  )}
                  {selectedAlert.autoUpgraded && (
                    <span className="status-badge bg-gradient-to-r from-danger-500 to-warning-500 text-white flex items-center gap-1">
                      <Zap className="w-3 h-3" />
                      自动升级
                    </span>
                  )}
                </div>
              </div>

              <div
                className={`grid grid-cols-2 gap-4 p-4 rounded-lg ${
                  selectedAlert.level === 2 ? 'bg-danger-50' : 'bg-warning-50'
                }`}
              >
                <div>
                  <p className="text-xs text-neutral-500 mb-1">当前指标</p>
                  <p
                    className={`text-2xl font-bold ${
                      selectedAlert.level === 2 ? 'text-danger-600' : 'text-warning-600'
                    }`}
                  >
                    {formatPercent(selectedAlert.metric)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-neutral-500 mb-1">预警阈值</p>
                  <p className="text-2xl font-bold text-neutral-600">
                    {formatPercent(selectedAlert.threshold)}
                  </p>
                </div>
              </div>

              <div>
                <h5 className="font-medium text-neutral-800 mb-3 flex items-center gap-2">
                  <User className="w-4 h-4" />
                  三级审批流程
                </h5>

                {hasRejected(selectedAlert.approvalFlow) && (
                  <div className="mb-4 p-3 bg-danger-50 border border-danger-200 rounded-lg flex items-center gap-2">
                    <XCircle className="w-5 h-5 text-danger-500" />
                    <span className="font-medium text-danger-700">已驳回</span>
                  </div>
                )}

                <div className="mb-4 p-3 bg-primary-50 border border-primary-200 rounded-lg">
                  <p className="text-sm font-medium text-primary-700">
                    {getProgressText(selectedAlert.approvalFlow)}
                  </p>
                </div>

                <div className="relative">
                  <div className="absolute left-4 top-6 bottom-6 w-0.5 bg-neutral-200"></div>
                  {selectedAlert.approvalFlow.map((step, index) => {
                    const isBlocked = step.status === 'pending' && isStepBlocked(step.role, selectedAlert.approvalFlow);
                    const isRejectedFlow = hasRejected(selectedAlert.approvalFlow);
                    const canOperate = step.status === 'pending' && !isBlocked && !isRejectedFlow && selectedAlert.status !== 'resolved';
                    return (
                      <div
                        key={step.id}
                        className="relative flex items-start gap-4 pb-6 last:pb-0"
                      >
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center z-10 ${
                            step.status === 'approved'
                              ? 'bg-success-500'
                              : step.status === 'rejected'
                              ? 'bg-danger-500'
                              : isBlocked || isRejectedFlow
                              ? 'bg-neutral-200'
                              : 'bg-neutral-300'
                          }`}
                        >
                          {getApprovalStatusIcon(step.status)}
                        </div>
                        <div className="flex-1 pt-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-medium text-neutral-800">
                              {getApprovalRoleLabel(step.role)}
                            </span>
                            <span
                              className={`text-sm ${
                                step.status === 'approved'
                                  ? 'text-success-600'
                                  : step.status === 'rejected'
                                  ? 'text-danger-600'
                                  : isBlocked || isRejectedFlow
                                  ? 'text-neutral-300'
                                  : 'text-neutral-400'
                              }`}
                            >
                              {step.status === 'approved'
                                ? '已通过'
                                : step.status === 'rejected'
                                ? '已驳回'
                                : '待处理'}
                            </span>
                          </div>
                          {step.approver && (
                            <p className="text-sm text-neutral-500 mb-1">
                              审批人: {step.approver}
                            </p>
                          )}
                          {step.comment && (
                            <p className="text-sm text-neutral-600 bg-neutral-50 p-2 rounded">
                              {step.comment}
                            </p>
                          )}
                          {step.approvedAt && (
                            <p className="text-xs text-neutral-400 mt-1 flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {formatDateTime(step.approvedAt)}
                            </p>
                          )}

                          {canOperate && (
                            <div className="mt-3 space-y-2">
                              {getUserApprovalRole(user?.role) === step.role ? (
                                <>
                                  <textarea
                                    value={approvalComment}
                                    onChange={(e) => setApprovalComment(e.target.value)}
                                    placeholder="请输入审批意见..."
                                    className="input-field text-sm"
                                    rows={2}
                                  />
                                  <div className="flex gap-2">
                                    <button
                                      onClick={() =>
                                        handleApprove(selectedAlert.id, 'approved')
                                      }
                                      disabled={submitting}
                                      className="btn-primary text-sm flex items-center gap-1"
                                    >
                                      <Check className="w-4 h-4" />
                                      通过
                                    </button>
                                    <button
                                      onClick={() =>
                                        handleApprove(selectedAlert.id, 'rejected')
                                      }
                                      disabled={submitting}
                                      className="btn-danger text-sm flex items-center gap-1"
                                    >
                                      <XCircle className="w-4 h-4" />
                                      驳回
                                    </button>
                                  </div>
                                </>
                              ) : (
                                <p className="text-sm text-neutral-400 flex items-center gap-1">
                                  <Info className="w-4 h-4" />
                                  当前账号无权处理此步骤
                                </p>
                              )}
                            </div>
                          )}

                          {step.status === 'pending' && (isBlocked || isRejectedFlow) && selectedAlert.status !== 'resolved' && (
                            <div className="mt-3">
                              <p className="text-sm text-neutral-400 flex items-center gap-1">
                                <Info className="w-4 h-4" />
                                {isRejectedFlow ? '审批流程已终止' : '等待上一环节处理完成'}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {getProcessedSteps(selectedAlert.approvalFlow).length > 0 && (
                <div>
                  <h5 className="font-medium text-neutral-800 mb-3 flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    审批记录
                  </h5>
                  <div className="relative pl-2">
                    <div className="absolute left-5 top-3 bottom-3 w-0.5 bg-neutral-200"></div>
                    {getProcessedSteps(selectedAlert.approvalFlow).map((step, index) => (
                      <div
                        key={step.id}
                        className="relative flex items-start gap-4 pb-5 last:pb-0"
                      >
                        <div
                          className={`w-3 h-3 rounded-full z-10 mt-1.5 ${
                            step.status === 'approved'
                              ? 'bg-success-500'
                              : 'bg-danger-500'
                          }`}
                        ></div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-medium text-neutral-800 flex items-center gap-2">
                              {getApprovalRoleLabel(step.role)}
                              {step.status === 'approved' ? (
                                <span className="text-success-600 text-sm flex items-center gap-1">
                                  <Check className="w-4 h-4" />
                                  通过
                                </span>
                              ) : (
                                <span className="text-danger-600 text-sm flex items-center gap-1">
                                  <XCircle className="w-4 h-4" />
                                  驳回
                                </span>
                              )}
                            </span>
                          </div>
                          <p className="text-sm text-neutral-500 mb-1">
                            审批人: {step.approver}
                          </p>
                          {step.comment && (
                            <p className="text-sm text-neutral-600 bg-neutral-50 p-2 rounded mb-1">
                              {step.comment}
                            </p>
                          )}
                          <p className="text-xs text-neutral-400 flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {formatDateTime(step.approvedAt)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-4 border-t border-neutral-200">
                {selectedAlert.status === 'pending' && (
                  <button
                    onClick={() => handleAcknowledge(selectedAlert.id)}
                    className="btn-primary flex items-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    确认预警
                  </button>
                )}
                {selectedAlert.status === 'approved' && (
                  <button
                    onClick={() => handleResolve(selectedAlert.id)}
                    className="btn-primary flex items-center gap-2"
                  >
                    <CheckCircle className="w-4 h-4" />
                    标记已解决
                  </button>
                )}
                <button
                  onClick={() => navigate(`/routes/${selectedAlert.routeId}`)}
                  className="btn-secondary flex items-center gap-2"
                >
                  查看线路详情
                </button>
              </div>
            </div>
          ) : (
            <div className="card p-12 text-center">
              <AlertTriangle className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
              <p className="text-neutral-500">选择左侧预警查看详情</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Alerts;

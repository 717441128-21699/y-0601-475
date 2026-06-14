import { useState, useEffect } from 'react';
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
} from 'lucide-react';
import api from '../utils/api';
import type { Alert, ApprovalStatus } from '../../shared/types';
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

  useEffect(() => {
    const fetchData = async () => {
      try {
        const params = new URLSearchParams();
        if (filters.type) params.append('type', filters.type);
        if (filters.level) params.append('level', filters.level);
        if (filters.status) params.append('status', filters.status);

        const res = await api.get(`/alerts?${params.toString()}`);
        setAlerts(res.data.data);
      } catch (error) {
        console.error('Failed to fetch alerts:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [filters]);

  const handleAcknowledge = async (alertId: string) => {
    try {
      await api.post(`/alerts/${alertId}/acknowledge`);
      setAlerts((prev) =>
        prev.map((a) => (a.id === alertId ? { ...a, status: 'processing' } : a))
      );
    } catch (error) {
      console.error('Failed to acknowledge alert:', error);
    }
  };

  const handleApprove = async (alertId: string, role: string, status: ApprovalStatus) => {
    if (!approvalComment.trim()) {
      alert('请填写审批意见');
      return;
    }

    setSubmitting(true);
    try {
      await api.post(`/alerts/${alertId}/approve`, {
        role,
        status,
        comment: approvalComment,
      });

      const res = await api.get('/alerts');
      setAlerts(res.data.data);

      const updated = res.data.data.find((a: Alert) => a.id === alertId);
      setSelectedAlert(updated || null);
      setApprovalComment('');
    } catch (error) {
      console.error('Failed to approve alert:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResolve = async (alertId: string) => {
    try {
      await api.post(`/alerts/${alertId}/resolve`);
      setAlerts((prev) =>
        prev.map((a) => (a.id === alertId ? { ...a, status: 'resolved' } : a))
      );
      setSelectedAlert(null);
    } catch (error) {
      console.error('Failed to resolve alert:', error);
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
        </div>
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

            return (
              <div
                key={alert.id}
                onClick={() => setSelectedAlert(alert)}
                className={`card p-4 cursor-pointer transition-all duration-200 animate-fade-in ${
                  isSelected ? 'ring-2 ring-primary-500 shadow-lg' : 'hover:shadow-md'
                }`}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`p-3 rounded-xl ${
                      levelColor === 'danger' ? 'bg-danger-50' : 'bg-warning-50'
                    }`}
                  >
                    <TypeIcon
                      className={`w-6 h-6 ${
                        levelColor === 'danger' ? 'text-danger-500' : 'text-warning-500'
                      }`}
                    />
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="font-bold text-neutral-800">{alert.routeName}</h4>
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
                      <span
                        className={`status-badge ${
                          alert.level === 2 ? 'status-critical' : 'status-alert'
                        }`}
                      >
                        {getAlertLevelLabel(alert.level)}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-neutral-500 mb-3">
                      <span>{getAlertTypeLabel(alert.type)}</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {getRemainingTime(alert.deadline)}
                      </span>
                    </div>

                    <div className="flex items-center gap-6">
                      <div>
                        <span className="text-xs text-neutral-400">当前值</span>
                        <div
                          className={`text-lg font-bold ${
                            alert.type === 'on_time'
                              ? alert.metric < 75
                                ? 'text-warning-600'
                                : 'text-success-600'
                              : alert.metric > 100
                              ? 'text-danger-600'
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
                <div className="flex items-center gap-3 mb-2">
                  <h4 className="text-xl font-bold text-neutral-800">
                    {selectedAlert.routeName}
                  </h4>
                  <span
                    className={`status-badge ${
                      selectedAlert.level === 2 ? 'status-critical' : 'status-alert'
                    }`}
                  >
                    {getAlertLevelLabel(selectedAlert.level)}
                  </span>
                </div>
                <p className="text-sm text-neutral-500">
                  {getAlertTypeLabel(selectedAlert.type)} · 触发于{' '}
                  {formatDateTime(selectedAlert.triggeredAt)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 p-4 bg-neutral-50 rounded-lg">
                <div>
                  <p className="text-xs text-neutral-500 mb-1">当前指标</p>
                  <p className="text-2xl font-bold text-danger-600">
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
                <div className="relative">
                  <div className="absolute left-4 top-6 bottom-6 w-0.5 bg-neutral-200"></div>
                  {selectedAlert.approvalFlow.map((step, index) => (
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

                        {step.status === 'pending' && selectedAlert.status !== 'resolved' && (
                          <div className="mt-3 space-y-2">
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
                                  handleApprove(selectedAlert.id, step.role, 'approved')
                                }
                                disabled={submitting}
                                className="btn-primary text-sm flex items-center gap-1"
                              >
                                <Check className="w-4 h-4" />
                                通过
                              </button>
                              <button
                                onClick={() =>
                                  handleApprove(selectedAlert.id, step.role, 'rejected')
                                }
                                disabled={submitting}
                                className="btn-danger text-sm flex items-center gap-1"
                              >
                                <XCircle className="w-4 h-4" />
                                驳回
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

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

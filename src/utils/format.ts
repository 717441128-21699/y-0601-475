import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';

dayjs.locale('zh-cn');

export const formatNumber = (num: number): string => {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + '万';
  }
  return num.toLocaleString('zh-CN');
};

export const formatPercent = (num: number, decimals = 1): string => {
  return `${num.toFixed(decimals)}%`;
};

export const formatDateTime = (date: string | Date): string => {
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss');
};

export const formatDate = (date: string | Date): string => {
  return dayjs(date).format('YYYY-MM-DD');
};

export const formatTime = (date: string | Date): string => {
  return dayjs(date).format('HH:mm:ss');
};

export const getRemainingTime = (deadline: string): string => {
  const now = dayjs();
  const end = dayjs(deadline);
  const diffHours = end.diff(now, 'hour');

  if (diffHours < 0) {
    return '已过期';
  }
  if (diffHours < 24) {
    return `剩余 ${diffHours} 小时`;
  }
  const diffDays = Math.floor(diffHours / 24);
  const remainingHours = diffHours % 24;
  return `剩余 ${diffDays} 天 ${remainingHours} 小时`;
};

export const getAlertTypeLabel = (type: string): string => {
  const labels: Record<string, string> = {
    on_time: '准点率预警',
    load_factor: '满载率预警',
  };
  return labels[type] || type;
};

export const getAlertLevelLabel = (level: number): string => {
  return level === 1 ? '一级预警' : '二级预警';
};

export const getAlertStatusLabel = (status: string): string => {
  const labels: Record<string, string> = {
    pending: '待处理',
    processing: '处理中',
    approved: '已通过',
    resolved: '已解决',
  };
  return labels[status] || status;
};

export const getRoleLabel = (role: string): string => {
  const labels: Record<string, string> = {
    dispatcher: '调度员',
    company_admin: '公交公司管理员',
    bureau_admin: '交通局管理员',
  };
  return labels[role] || role;
};

export const getApprovalRoleLabel = (role: string): string => {
  const labels: Record<string, string> = {
    dispatcher: '调度员',
    company: '公交公司复核',
    bureau: '交通局批准',
  };
  return labels[role] || role;
};

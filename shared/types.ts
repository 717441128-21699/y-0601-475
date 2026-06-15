export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

export interface CoreMetrics {
  activeVehicles: number;
  totalPassengers: number;
  avgOnTimeRate: number;
  avgLoadFactor: number;
  alertCount: number;
}

export interface Route {
  id: string;
  name: string;
  code: string;
  city: string;
  district: string;
  operator: string;
  stationCount: number;
  vehicleCount: number;
  onTimeRate: number;
  loadFactor: number;
  status: 'normal' | 'alert' | 'critical';
}

export interface Station {
  id: string;
  name: string;
  sequence: number;
  lng: number;
  lat: number;
  passengerFlow: number;
  avgWaitTime: number;
}

export type AlertType = 'on_time' | 'load_factor';
export type AlertLevel = 1 | 2;
export type AlertStatus = 'pending' | 'processing' | 'approved' | 'resolved';
export type ApprovalRole = 'dispatcher' | 'company' | 'bureau';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface Alert {
  id: string;
  routeId: string;
  routeName: string;
  type: AlertType;
  level: AlertLevel;
  metric: number;
  threshold: number;
  triggeredAt: string;
  deadline: string;
  status: AlertStatus;
  approvalFlow: ApprovalStep[];
  city?: string;
  district?: string;
  autoUpgraded?: boolean;
  consecutiveDays?: number;
  peakPeriod?: string;
}

export interface AutoCheckResult {
  totalScanned: number;
  newAlerts: number;
  upgradedAlerts: number;
  upgradedAlertIds: string[];
  alerts: Alert[];
}

export interface ApprovalStep {
  id: string;
  role: ApprovalRole;
  status: ApprovalStatus;
  approver: string;
  comment: string;
  approvedAt: string;
}

export interface PassengerFlow {
  stationId: string;
  stationName: string;
  hour: number;
  inbound: number;
  outbound: number;
  timestamp: string;
}

export interface VehicleGPS {
  vehicleId: string;
  routeId: string;
  lng: number;
  lat: number;
  speed: number;
  nextStation: string;
  timestamp: string;
}

export interface WeeklyReport {
  id: string;
  weekStart: string;
  weekEnd: string;
  city: string;
  avgOnTimeRate: number;
  onTimeRateYoY: number;
  avgLoadFactor: number;
  peakEvents: number;
  alertsResolved: number;
  recommendations: string[];
}

export interface CapacityForecast {
  date: string;
  routeId: string;
  routeName: string;
  expectedDemand: number;
  availableCapacity: number;
  gap: number;
  recommendedSchedules: ScheduleAdjustment[];
}

export interface ScheduleAdjustment {
  id: string;
  timeRange: string;
  originalInterval: number;
  recommendedInterval: number;
  additionalVehicles: number;
}

export type UserRole = 'dispatcher' | 'company_admin' | 'bureau_admin';

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  city: string;
  district: string;
  permissions: string[];
}

export interface HeatmapPoint {
  stationId: string;
  lng: number;
  lat: number;
  value: number;
  stationName: string;
}

export interface ODEntry {
  origin: string;
  destination: string;
  count: number;
}

export interface RankingItem {
  id: string;
  name: string;
  value: number;
  trend: number;
  rank: number;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface HolidayPlan {
  id: string;
  fileName: string;
  holidayName: string;
  startDate: string;
  endDate: string;
  routes: HolidayRoutePlan[];
  uploadedAt: string;
}

export interface HolidayRoutePlan {
  routeId: string;
  routeName: string;
  expectedPassengers: number;
  peakHours: string[];
}

export interface ForecastResult {
  holidayPlanId: string;
  forecasts: CapacityForecast[];
  generatedAt: string;
}

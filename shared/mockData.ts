import type {
  Route,
  Station,
  Alert,
  PassengerFlow,
  WeeklyReport,
  CapacityForecast,
  User,
  CoreMetrics,
  HeatmapPoint,
  ODEntry,
  RankingItem,
  VehicleGPS,
} from './types';

const baseLng = 116.4074;
const baseLat = 39.9042;

export const mockRoutes: Route[] = [
  {
    id: 'route-001',
    name: '1路公交',
    code: 'BUS001',
    city: '北京市',
    district: '朝阳区',
    operator: '北京公交集团',
    stationCount: 24,
    vehicleCount: 12,
    onTimeRate: 72.5,
    loadFactor: 108.3,
    status: 'critical',
  },
  {
    id: 'route-002',
    name: '57路公交',
    code: 'BUS057',
    city: '北京市',
    district: '海淀区',
    operator: '北京公交集团',
    stationCount: 18,
    vehicleCount: 8,
    onTimeRate: 73.8,
    loadFactor: 95.2,
    status: 'alert',
  },
  {
    id: 'route-003',
    name: '300路内环',
    code: 'BUS300',
    city: '北京市',
    district: '朝阳区',
    operator: '北京公交集团',
    stationCount: 36,
    vehicleCount: 20,
    onTimeRate: 82.1,
    loadFactor: 88.7,
    status: 'normal',
  },
  {
    id: 'route-004',
    name: '特8路外环',
    code: 'BUST08',
    city: '北京市',
    district: '丰台区',
    operator: '北京公交集团',
    stationCount: 32,
    vehicleCount: 16,
    onTimeRate: 78.5,
    loadFactor: 82.4,
    status: 'normal',
  },
  {
    id: 'route-005',
    name: '快速公交1线',
    code: 'BRT001',
    city: '北京市',
    district: '东城区',
    operator: '北京公交集团',
    stationCount: 16,
    vehicleCount: 14,
    onTimeRate: 89.3,
    loadFactor: 76.8,
    status: 'normal',
  },
  {
    id: 'route-006',
    name: '13路公交',
    code: 'BUS013',
    city: '北京市',
    district: '西城区',
    operator: '北京公交集团',
    stationCount: 22,
    vehicleCount: 10,
    onTimeRate: 85.6,
    loadFactor: 71.5,
    status: 'normal',
  },
  {
    id: 'route-007',
    name: '44路外环',
    code: 'BUS044',
    city: '北京市',
    district: '西城区',
    operator: '北京公交集团',
    stationCount: 28,
    vehicleCount: 12,
    onTimeRate: 69.8,
    loadFactor: 115.2,
    status: 'critical',
  },
  {
    id: 'route-008',
    name: '105路电车',
    code: 'BUS105',
    city: '北京市',
    district: '海淀区',
    operator: '北京公交集团',
    stationCount: 26,
    vehicleCount: 14,
    onTimeRate: 81.2,
    loadFactor: 68.9,
    status: 'normal',
  },
];

const stationNames = [
  '北京站', '崇文门', '前门', '和平门', '宣武门', '长椿街',
  '复兴门', '阜成门', '车公庄', '西直门', '新街口', '平安里',
  '北海北门', '地安门', '南锣鼓巷', '东四', '灯市口', '东单',
  '建国门', '永安里', '国贸', '大望路', '四惠', '四惠东'
];

export const mockStations: Station[] = stationNames.map((name, index) => ({
  id: `station-${String(index + 1).padStart(3, '0')}`,
  name,
  sequence: index + 1,
  lng: baseLng + (index - 12) * 0.015,
  lat: baseLat + Math.sin(index * 0.3) * 0.02,
  passengerFlow: Math.floor(2000 + Math.random() * 8000),
  avgWaitTime: Math.floor(3 + Math.random() * 12),
}));

export const mockCoreMetrics: CoreMetrics = {
  activeVehicles: 328,
  totalPassengers: 1285632,
  avgOnTimeRate: 78.6,
  avgLoadFactor: 84.2,
  alertCount: 8,
};

export const mockAlerts: Alert[] = [
  {
    id: 'alert-001',
    routeId: 'route-001',
    routeName: '1路公交',
    type: 'on_time',
    level: 2,
    metric: 72.5,
    threshold: 75,
    triggeredAt: '2026-06-12T08:00:00Z',
    deadline: '2026-06-16T08:00:00Z',
    status: 'processing',
    approvalFlow: [
      {
        id: 'step-001',
        role: 'dispatcher',
        status: 'approved',
        approver: '张调度',
        comment: '已申请增加2台高峰加车，缩短发车间隔至3分钟',
        approvedAt: '2026-06-12T10:30:00Z',
      },
      {
        id: 'step-002',
        role: 'company',
        status: 'approved',
        approver: '李经理',
        comment: '同意加车方案，已协调车辆调度',
        approvedAt: '2026-06-13T09:15:00Z',
      },
      {
        id: 'step-003',
        role: 'bureau',
        status: 'pending',
        approver: '',
        comment: '',
        approvedAt: '',
      },
    ],
  },
  {
    id: 'alert-002',
    routeId: 'route-001',
    routeName: '1路公交',
    type: 'load_factor',
    level: 2,
    metric: 108.3,
    threshold: 100,
    triggeredAt: '2026-06-11T09:30:00Z',
    deadline: '2026-06-15T09:30:00Z',
    status: 'processing',
    approvalFlow: [
      {
        id: 'step-004',
        role: 'dispatcher',
        status: 'approved',
        approver: '张调度',
        comment: '早高峰7:30-8:30满载率超标，建议增加区间车',
        approvedAt: '2026-06-11T11:00:00Z',
      },
      {
        id: 'step-005',
        role: 'company',
        status: 'pending',
        approver: '',
        comment: '',
        approvedAt: '',
      },
      {
        id: 'step-006',
        role: 'bureau',
        status: 'pending',
        approver: '',
        comment: '',
        approvedAt: '',
      },
    ],
  },
  {
    id: 'alert-003',
    routeId: 'route-002',
    routeName: '57路公交',
    type: 'on_time',
    level: 1,
    metric: 73.8,
    threshold: 75,
    triggeredAt: '2026-06-14T08:00:00Z',
    deadline: '2026-06-16T08:00:00Z',
    status: 'pending',
    approvalFlow: [
      {
        id: 'step-007',
        role: 'dispatcher',
        status: 'pending',
        approver: '',
        comment: '',
        approvedAt: '',
      },
      {
        id: 'step-008',
        role: 'company',
        status: 'pending',
        approver: '',
        comment: '',
        approvedAt: '',
      },
      {
        id: 'step-009',
        role: 'bureau',
        status: 'pending',
        approver: '',
        comment: '',
        approvedAt: '',
      },
    ],
  },
  {
    id: 'alert-004',
    routeId: 'route-007',
    routeName: '44路外环',
    type: 'on_time',
    level: 2,
    metric: 69.8,
    threshold: 75,
    triggeredAt: '2026-06-10T08:00:00Z',
    deadline: '2026-06-14T08:00:00Z',
    status: 'processing',
    approvalFlow: [
      {
        id: 'step-010',
        role: 'dispatcher',
        status: 'approved',
        approver: '王调度',
        comment: '西直门拥堵严重，建议调整绕行方案',
        approvedAt: '2026-06-10T14:20:00Z',
      },
      {
        id: 'step-011',
        role: 'company',
        status: 'approved',
        approver: '赵经理',
        comment: '同意绕行方案，已上报交通局',
        approvedAt: '2026-06-11T10:45:00Z',
      },
      {
        id: 'step-012',
        role: 'bureau',
        status: 'approved',
        approver: '刘局长',
        comment: '同意临时绕行，注意公示信息',
        approvedAt: '2026-06-12T16:30:00Z',
      },
    ],
  },
  {
    id: 'alert-005',
    routeId: 'route-007',
    routeName: '44路外环',
    type: 'load_factor',
    level: 1,
    metric: 115.2,
    threshold: 100,
    triggeredAt: '2026-06-14T09:00:00Z',
    deadline: '2026-06-16T09:00:00Z',
    status: 'pending',
    approvalFlow: [
      {
        id: 'step-013',
        role: 'dispatcher',
        status: 'pending',
        approver: '',
        comment: '',
        approvedAt: '',
      },
      {
        id: 'step-014',
        role: 'company',
        status: 'pending',
        approver: '',
        comment: '',
        approvedAt: '',
      },
      {
        id: 'step-015',
        role: 'bureau',
        status: 'pending',
        approver: '',
        comment: '',
        approvedAt: '',
      },
    ],
  },
];

export const generatePassengerFlow = (stationId: string, stationName: string): PassengerFlow[] => {
  const flows: PassengerFlow[] = [];
  for (let hour = 5; hour <= 23; hour++) {
    const baseFlow = hour >= 7 && hour <= 9 ? 800 : hour >= 17 && hour <= 19 ? 700 : 200;
    flows.push({
      stationId,
      stationName,
      hour,
      inbound: Math.floor(baseFlow * (0.8 + Math.random() * 0.4)),
      outbound: Math.floor(baseFlow * (0.7 + Math.random() * 0.5)),
      timestamp: new Date().toISOString(),
    });
  }
  return flows;
};

export const mockHeatmapData: HeatmapPoint[] = mockStations.map((station) => ({
  lng: station.lng,
  lat: station.lat,
  value: station.passengerFlow,
  stationName: station.name,
}));

export const mockOnTimeRanking: RankingItem[] = mockRoutes
  .sort((a, b) => b.onTimeRate - a.onTimeRate)
  .map((route, index) => ({
    id: route.id,
    name: route.name,
    value: route.onTimeRate,
    trend: (Math.random() - 0.5) * 5,
    rank: index + 1,
  }));

export const mockLoadFactorRanking: RankingItem[] = mockRoutes
  .sort((a, b) => b.loadFactor - a.loadFactor)
  .map((route, index) => ({
    id: route.id,
    name: route.name,
    value: route.loadFactor,
    trend: (Math.random() - 0.5) * 8,
    rank: index + 1,
  }));

export const mockODMatrix: ODEntry[] = [];
for (let i = 0; i < 8; i++) {
  for (let j = i + 1; j < 8; j++) {
    if (Math.random() > 0.3) {
      mockODMatrix.push({
        origin: stationNames[i],
        destination: stationNames[j],
        count: Math.floor(100 + Math.random() * 900),
      });
    }
  }
}

export const mockWeeklyReports: WeeklyReport[] = [
  {
    id: 'report-2026-w24',
    weekStart: '2026-06-08',
    weekEnd: '2026-06-14',
    city: '北京市',
    avgOnTimeRate: 78.6,
    onTimeRateYoY: 3.2,
    avgLoadFactor: 84.2,
    peakEvents: 15,
    alertsResolved: 6,
    recommendations: [
      '1路公交早高峰7:30-8:30建议增加2台区间车，发车间隔从5分钟缩短至3分钟',
      '44路外环西直门段拥堵严重，建议早晚高峰临时绕行北礼士路',
      '57路公交准点率连续下降，建议排查调度执行情况',
    ],
  },
  {
    id: 'report-2026-w23',
    weekStart: '2026-06-01',
    weekEnd: '2026-06-07',
    city: '北京市',
    avgOnTimeRate: 75.4,
    onTimeRateYoY: 1.8,
    avgLoadFactor: 81.5,
    peakEvents: 12,
    alertsResolved: 4,
    recommendations: [
      '300路内环周末客流增加，建议增加运力投放',
      '快速公交1线准点率表现优秀，可作为标杆线路推广',
    ],
  },
];

export const mockCapacityForecasts: CapacityForecast[] = [
  {
    date: '2026-06-20',
    routeId: 'route-001',
    routeName: '1路公交',
    expectedDemand: 45000,
    availableCapacity: 36000,
    gap: 9000,
    recommendedSchedules: [
      {
        id: 'adj-001',
        timeRange: '07:00-09:00',
        originalInterval: 5,
        recommendedInterval: 3,
        additionalVehicles: 4,
      },
      {
        id: 'adj-002',
        timeRange: '17:00-19:00',
        originalInterval: 6,
        recommendedInterval: 4,
        additionalVehicles: 2,
      },
    ],
  },
  {
    date: '2026-06-20',
    routeId: 'route-003',
    routeName: '300路内环',
    expectedDemand: 68000,
    availableCapacity: 52000,
    gap: 16000,
    recommendedSchedules: [
      {
        id: 'adj-003',
        timeRange: '08:00-10:00',
        originalInterval: 4,
        recommendedInterval: 2,
        additionalVehicles: 6,
      },
      {
        id: 'adj-004',
        timeRange: '16:00-18:00',
        originalInterval: 5,
        recommendedInterval: 3,
        additionalVehicles: 4,
      },
    ],
  },
];

export const mockUsers: User[] = [
  {
    id: 'user-001',
    username: 'dispatcher01',
    name: '张调度',
    role: 'dispatcher',
    city: '北京市',
    district: '朝阳区',
    permissions: ['routes:view', 'alerts:handle', 'forecast:upload'],
  },
  {
    id: 'user-002',
    username: 'company01',
    name: '李经理',
    role: 'company_admin',
    city: '北京市',
    district: '',
    permissions: ['routes:manage', 'alerts:review', 'reports:view'],
  },
  {
    id: 'user-003',
    username: 'bureau01',
    name: '刘局长',
    role: 'bureau_admin',
    city: '北京市',
    district: '',
    permissions: ['*'],
  },
];

export const generateVehicleGPS = (routeId: string): VehicleGPS[] => {
  const route = mockRoutes.find(r => r.id === routeId);
  if (!route) return [];
  
  const vehicles: VehicleGPS[] = [];
  for (let i = 0; i < route.vehicleCount; i++) {
    const progress = (i / route.vehicleCount) * 23;
    const stationIndex = Math.floor(progress);
    const station = mockStations[stationIndex] || mockStations[0];
    
    vehicles.push({
      vehicleId: `vehicle-${routeId}-${String(i + 1).padStart(3, '0')}`,
      routeId,
      lng: station.lng + (Math.random() - 0.5) * 0.005,
      lat: station.lat + (Math.random() - 0.5) * 0.005,
      speed: Math.floor(15 + Math.random() * 30),
      nextStation: mockStations[Math.min(stationIndex + 1, 23)]?.name || stationNames[23],
      timestamp: new Date().toISOString(),
    });
  }
  return vehicles;
};

export const mockCurrentUser: User = mockUsers[0];

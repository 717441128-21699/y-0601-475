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

export const cityCoordinates: Record<string, [number, number]> = {
  '北京市': [116.4074, 39.9042],
  '上海市': [121.4737, 31.2304],
  '广州市': [113.2644, 23.1291],
  '深圳市': [114.0579, 22.5431],
};

const beijingBaseLng = 116.4074;
const beijingBaseLat = 39.9042;

const shanghaiBaseLng = 121.4737;
const shanghaiBaseLat = 31.2304;

const guangzhouBaseLng = 113.2644;
const guangzhouBaseLat = 23.1291;

const shenzhenBaseLng = 114.0579;
const shenzhenBaseLat = 22.5431;

const beijingRouteConfigs = [
  { id: 'route-001', name: '1路公交', code: 'BUS001', district: '朝阳区', operator: '北京公交集团', stationCount: 24, vehicleCount: 12, onTimeRate: 72.5, loadFactor: 108.3, status: 'critical' as const },
  { id: 'route-002', name: '57路公交', code: 'BUS057', district: '海淀区', operator: '北京公交集团', stationCount: 18, vehicleCount: 8, onTimeRate: 73.8, loadFactor: 95.2, status: 'alert' as const },
  { id: 'route-003', name: '300路内环', code: 'BUS300', district: '朝阳区', operator: '北京公交集团', stationCount: 36, vehicleCount: 20, onTimeRate: 82.1, loadFactor: 88.7, status: 'normal' as const },
  { id: 'route-004', name: '特8路外环', code: 'BUST08', district: '丰台区', operator: '北京公交集团', stationCount: 32, vehicleCount: 16, onTimeRate: 78.5, loadFactor: 82.4, status: 'normal' as const },
  { id: 'route-005', name: '快速公交1线', code: 'BRT001', district: '东城区', operator: '北京公交集团', stationCount: 16, vehicleCount: 14, onTimeRate: 89.3, loadFactor: 76.8, status: 'normal' as const },
  { id: 'route-006', name: '13路公交', code: 'BUS013', district: '西城区', operator: '北京公交集团', stationCount: 22, vehicleCount: 10, onTimeRate: 85.6, loadFactor: 71.5, status: 'normal' as const },
  { id: 'route-007', name: '44路外环', code: 'BUS044', district: '西城区', operator: '北京公交集团', stationCount: 28, vehicleCount: 12, onTimeRate: 69.8, loadFactor: 115.2, status: 'critical' as const },
  { id: 'route-008', name: '105路电车', code: 'BUS105', district: '海淀区', operator: '北京公交集团', stationCount: 26, vehicleCount: 14, onTimeRate: 81.2, loadFactor: 68.9, status: 'normal' as const },
];

const shanghaiRouteConfigs = [
  { id: 'route-sh-001', name: '71路中运量', code: 'BUS71', district: '黄浦区', operator: '上海巴士集团', stationCount: 25, vehicleCount: 18, onTimeRate: 85.3, loadFactor: 92.1, status: 'normal' as const },
  { id: 'route-sh-002', name: '49路公交', code: 'BUS049', district: '徐汇区', operator: '上海巴士集团', stationCount: 20, vehicleCount: 10, onTimeRate: 78.6, loadFactor: 88.4, status: 'normal' as const },
  { id: 'route-sh-003', name: '925路公交', code: 'BUS925', district: '长宁区', operator: '上海巴士集团', stationCount: 30, vehicleCount: 15, onTimeRate: 71.2, loadFactor: 105.6, status: 'critical' as const },
  { id: 'route-sh-004', name: '隧道三线', code: 'BUSSD3', district: '浦东新区', operator: '上海浦东公交', stationCount: 18, vehicleCount: 12, onTimeRate: 74.8, loadFactor: 98.3, status: 'alert' as const },
  { id: 'route-sh-005', name: '大桥一线', code: 'BUSDQ1', district: '杨浦区', operator: '上海巴士集团', stationCount: 22, vehicleCount: 14, onTimeRate: 82.5, loadFactor: 79.6, status: 'normal' as const },
  { id: 'route-sh-006', name: '911路公交', code: 'BUS911', district: '闵行区', operator: '上海巴士集团', stationCount: 28, vehicleCount: 16, onTimeRate: 68.9, loadFactor: 112.5, status: 'critical' as const },
  { id: 'route-sh-007', name: '世博专线', code: 'BUSSB1', district: '浦东新区', operator: '上海浦东公交', stationCount: 16, vehicleCount: 20, onTimeRate: 91.2, loadFactor: 72.3, status: 'normal' as const },
  { id: 'route-sh-008', name: '21路电车', code: 'BUS021', district: '静安区', operator: '上海巴士集团', stationCount: 24, vehicleCount: 12, onTimeRate: 79.8, loadFactor: 85.2, status: 'normal' as const },
];

const guangzhouRouteConfigs = [
  { id: 'route-gz-001', name: 'B1快速公交', code: 'BRTB1', district: '天河区', operator: '广州公交集团', stationCount: 26, vehicleCount: 22, onTimeRate: 83.5, loadFactor: 95.8, status: 'normal' as const },
  { id: 'route-gz-002', name: '1路公交', code: 'BUS001', district: '越秀区', operator: '广州公交集团', stationCount: 22, vehicleCount: 12, onTimeRate: 76.2, loadFactor: 89.3, status: 'normal' as const },
  { id: 'route-gz-003', name: '301路公交', code: 'BUS301', district: '番禺区', operator: '广州公交集团', stationCount: 32, vehicleCount: 16, onTimeRate: 69.5, loadFactor: 110.2, status: 'critical' as const },
  { id: 'route-gz-004', name: '89路公交', code: 'BUS089', district: '海珠区', operator: '广州公交集团', stationCount: 20, vehicleCount: 10, onTimeRate: 72.8, loadFactor: 102.4, status: 'alert' as const },
  { id: 'route-gz-005', name: '旅游公交1线', code: 'BUSTR1', district: '荔湾区', operator: '广州公交集团', stationCount: 18, vehicleCount: 8, onTimeRate: 88.6, loadFactor: 74.5, status: 'normal' as const },
  { id: 'route-gz-006', name: '540路公交', code: 'BUS540', district: '白云区', operator: '广州公交集团', stationCount: 28, vehicleCount: 14, onTimeRate: 70.3, loadFactor: 108.7, status: 'critical' as const },
  { id: 'route-gz-007', name: 'B2快速公交', code: 'BRTB2', district: '天河区', operator: '广州公交集团', stationCount: 24, vehicleCount: 20, onTimeRate: 86.4, loadFactor: 82.1, status: 'normal' as const },
  { id: 'route-gz-008', name: '244路公交', code: 'BUS244', district: '越秀区', operator: '广州公交集团', stationCount: 26, vehicleCount: 14, onTimeRate: 77.9, loadFactor: 86.5, status: 'normal' as const },
];

const shenzhenRouteConfigs = [
  { id: 'route-sz-001', name: 'M191路公交', code: 'BUSM191', district: '福田区', operator: '深圳巴士集团', stationCount: 28, vehicleCount: 18, onTimeRate: 81.2, loadFactor: 93.6, status: 'normal' as const },
  { id: 'route-sz-002', name: '101路公交', code: 'BUS101', district: '罗湖区', operator: '深圳巴士集团', stationCount: 24, vehicleCount: 12, onTimeRate: 75.6, loadFactor: 87.2, status: 'normal' as const },
  { id: 'route-sz-003', name: 'E11路快线', code: 'BUSE11', district: '南山区', operator: '深圳巴士集团', stationCount: 16, vehicleCount: 20, onTimeRate: 88.9, loadFactor: 78.4, status: 'normal' as const },
  { id: 'route-sz-004', name: '337路公交', code: 'BUS337', district: '宝安区', operator: '深圳巴士集团', stationCount: 34, vehicleCount: 16, onTimeRate: 68.4, loadFactor: 112.8, status: 'critical' as const },
  { id: 'route-sz-005', name: 'M290路公交', code: 'BUSM290', district: '龙岗区', operator: '深圳巴士集团', stationCount: 30, vehicleCount: 14, onTimeRate: 71.8, loadFactor: 104.5, status: 'alert' as const },
  { id: 'route-sz-006', name: 'J1路快线', code: 'BUSJ1', district: '盐田区', operator: '深圳巴士集团', stationCount: 20, vehicleCount: 12, onTimeRate: 85.3, loadFactor: 76.9, status: 'normal' as const },
  { id: 'route-sz-007', name: 'M372路公交', code: 'BUSM372', district: '龙华区', operator: '深圳巴士集团', stationCount: 26, vehicleCount: 14, onTimeRate: 70.1, loadFactor: 106.3, status: 'critical' as const },
  { id: 'route-sz-008', name: '高快巴士1号', code: 'BUSGK1', district: '光明区', operator: '深圳巴士集团', stationCount: 14, vehicleCount: 10, onTimeRate: 90.5, loadFactor: 71.2, status: 'normal' as const },
];

const buildRoutes = (configs: typeof beijingRouteConfigs, city: string): Route[] => {
  return configs.map(config => ({
    ...config,
    city,
  }));
};

export const beijingRoutes = buildRoutes(beijingRouteConfigs, '北京市');
export const shanghaiRoutes = buildRoutes(shanghaiRouteConfigs, '上海市');
export const guangzhouRoutes = buildRoutes(guangzhouRouteConfigs, '广州市');
export const shenzhenRoutes = buildRoutes(shenzhenRouteConfigs, '深圳市');

export const mockRoutes: Route[] = [
  ...beijingRoutes,
  ...shanghaiRoutes,
  ...guangzhouRoutes,
  ...shenzhenRoutes,
];

export const beijingStationNames = [
  '北京站', '崇文门', '前门', '和平门', '宣武门', '长椿街',
  '复兴门', '阜成门', '车公庄', '西直门', '新街口', '平安里',
  '北海北门', '地安门', '南锣鼓巷', '东四', '灯市口', '东单',
  '建国门', '永安里', '国贸', '大望路', '四惠', '四惠东'
];

export const shanghaiStationNames = [
  '人民广场', '南京东路', '外滩', '豫园', '陆家嘴', '世纪大道',
  '静安寺', '中山公园', '徐家汇', '漕河泾', '莘庄', '虹桥',
  '五角场', '四川北路', '提篮桥', '浦东新区', '张江高科', '龙阳路',
  '上海火车站', '上海南站', '虹桥火车站', '浦东机场', '虹桥机场', '静安体育中心'
];

export const guangzhouStationNames = [
  '广州火车站', '越秀公园', '纪念堂', '公园前', '海珠广场', '北京路',
  '天河城', '体育西路', '珠江新城', '广州塔', '客村', '中大',
  '烈士陵园', '东山口', '杨箕', '五羊邨', '珠江新城', '猎德',
  '广州南站', '广州东站', '白云机场', '番禺广场', '天河客运站', '西塱'
];

export const shenzhenStationNames = [
  '福田站', '市民中心', '会展中心', '购物公园', '华强路', '科学馆',
  '大剧院', '老街', '国贸', '罗湖站', '黄贝岭', '翠竹',
  '世界之窗', '华侨城', '深大', '高新园', '科技园', '后海',
  '深圳北站', '深圳东站', '深圳站', '宝安机场', '福田口岸', '蛇口港'
];

const buildStations = (names: string[], baseLng: number, baseLat: number, prefix: string): Station[] => {
  return names.map((name, index) => ({
    id: `${prefix}-station-${String(index + 1).padStart(3, '0')}`,
    name,
    sequence: index + 1,
    lng: baseLng + (index - 12) * 0.015,
    lat: baseLat + Math.sin(index * 0.3) * 0.02,
    passengerFlow: Math.floor(2000 + Math.random() * 8000),
    avgWaitTime: Math.floor(3 + Math.random() * 12),
  }));
};

export const beijingStations = buildStations(beijingStationNames, beijingBaseLng, beijingBaseLat, 'bj');
export const shanghaiStations = buildStations(shanghaiStationNames, shanghaiBaseLng, shanghaiBaseLat, 'sh');
export const guangzhouStations = buildStations(guangzhouStationNames, guangzhouBaseLng, guangzhouBaseLat, 'gz');
export const shenzhenStations = buildStations(shenzhenStationNames, shenzhenBaseLng, shenzhenBaseLat, 'sz');

export const mockStations: Station[] = [
  ...beijingStations,
  ...shanghaiStations,
  ...guangzhouStations,
  ...shenzhenStations,
];

export const cityCoreMetrics: Record<string, CoreMetrics> = {
  '北京市': {
    activeVehicles: 328,
    totalPassengers: 1285632,
    avgOnTimeRate: 78.6,
    avgLoadFactor: 84.2,
    alertCount: 8,
  },
  '上海市': {
    activeVehicles: 412,
    totalPassengers: 1562890,
    avgOnTimeRate: 81.3,
    avgLoadFactor: 82.7,
    alertCount: 6,
  },
  '广州市': {
    activeVehicles: 286,
    totalPassengers: 987456,
    avgOnTimeRate: 77.2,
    avgLoadFactor: 86.5,
    alertCount: 7,
  },
  '深圳市': {
    activeVehicles: 258,
    totalPassengers: 876543,
    avgOnTimeRate: 82.1,
    avgLoadFactor: 83.9,
    alertCount: 5,
  },
};

export const mockCoreMetrics: CoreMetrics = cityCoreMetrics['北京市'];

const buildAlertsForCity = (routes: Route[], city: string, prefix: string): Alert[] => {
  const alerts: Alert[] = [];
  const criticalRoutes = routes.filter(r => r.status === 'critical');
  const alertRoutes = routes.filter(r => r.status === 'alert');

  criticalRoutes.forEach((route, idx) => {
    alerts.push({
      id: `${prefix}-alert-${String(idx * 2 + 1).padStart(3, '0')}`,
      routeId: route.id,
      routeName: route.name,
      city: route.city,
      district: route.district,
      type: 'on_time' as const,
      level: 2,
      metric: route.onTimeRate,
      threshold: 75,
      triggeredAt: `2026-06-${10 + idx}T08:00:00Z`,
      deadline: `2026-06-${14 + idx}T08:00:00Z`,
      status: idx === 0 ? 'processing' : 'pending',
      autoUpgraded: idx === 0,
      consecutiveDays: 3,
      peakPeriod: '',
      approvalFlow: [
        { id: `${prefix}-step-${String(idx * 6 + 1).padStart(3, '0')}`, role: 'dispatcher', status: idx === 0 ? 'approved' : 'pending', approver: idx === 0 ? '调度员' : '', comment: idx === 0 ? '已申请增加高峰加车' : '', approvedAt: idx === 0 ? `2026-06-${10 + idx}T10:30:00Z` : '' },
        { id: `${prefix}-step-${String(idx * 6 + 2).padStart(3, '0')}`, role: 'company', status: idx === 0 ? 'approved' : 'pending', approver: idx === 0 ? '运营经理' : '', comment: idx === 0 ? '同意加车方案' : '', approvedAt: idx === 0 ? `2026-06-${11 + idx}T09:15:00Z` : '' },
        { id: `${prefix}-step-${String(idx * 6 + 3).padStart(3, '0')}`, role: 'bureau', status: 'pending', approver: '', comment: '', approvedAt: '' },
      ],
    });
    alerts.push({
      id: `${prefix}-alert-${String(idx * 2 + 2).padStart(3, '0')}`,
      routeId: route.id,
      routeName: route.name,
      city: route.city,
      district: route.district,
      type: 'load_factor' as const,
      level: 1,
      metric: route.loadFactor,
      threshold: 100,
      triggeredAt: `2026-06-${11 + idx}T09:30:00Z`,
      deadline: `2026-06-${15 + idx}T09:30:00Z`,
      status: 'pending',
      autoUpgraded: false,
      consecutiveDays: 0,
      peakPeriod: '早高峰',
      approvalFlow: [
        { id: `${prefix}-step-${String(idx * 6 + 4).padStart(3, '0')}`, role: 'dispatcher', status: 'pending', approver: '', comment: '', approvedAt: '' },
        { id: `${prefix}-step-${String(idx * 6 + 5).padStart(3, '0')}`, role: 'company', status: 'pending', approver: '', comment: '', approvedAt: '' },
        { id: `${prefix}-step-${String(idx * 6 + 6).padStart(3, '0')}`, role: 'bureau', status: 'pending', approver: '', comment: '', approvedAt: '' },
      ],
    });
  });

  alertRoutes.forEach((route, idx) => {
    alerts.push({
      id: `${prefix}-alert-${String(criticalRoutes.length * 2 + idx + 1).padStart(3, '0')}`,
      routeId: route.id,
      routeName: route.name,
      city: route.city,
      district: route.district,
      type: 'on_time' as const,
      level: 1,
      metric: route.onTimeRate,
      threshold: 75,
      triggeredAt: `2026-06-${12 + idx}T08:00:00Z`,
      deadline: `2026-06-${16 + idx}T08:00:00Z`,
      status: 'pending',
      autoUpgraded: false,
      consecutiveDays: 2,
      peakPeriod: '',
      approvalFlow: [
        { id: `${prefix}-step-${String(criticalRoutes.length * 6 + idx * 3 + 1).padStart(3, '0')}`, role: 'dispatcher', status: 'pending', approver: '', comment: '', approvedAt: '' },
        { id: `${prefix}-step-${String(criticalRoutes.length * 6 + idx * 3 + 2).padStart(3, '0')}`, role: 'company', status: 'pending', approver: '', comment: '', approvedAt: '' },
        { id: `${prefix}-step-${String(criticalRoutes.length * 6 + idx * 3 + 3).padStart(3, '0')}`, role: 'bureau', status: 'pending', approver: '', comment: '', approvedAt: '' },
      ],
    });
  });

  return alerts;
};

const beijingAlerts: Alert[] = [
  {
    id: 'alert-001',
    routeId: 'route-001',
    routeName: '1路公交',
    city: '北京市',
    district: '朝阳区',
    type: 'on_time',
    level: 2,
    metric: 72.5,
    threshold: 75,
    triggeredAt: '2026-06-12T08:00:00Z',
    deadline: '2026-06-16T08:00:00Z',
    status: 'processing',
    autoUpgraded: true,
    consecutiveDays: 4,
    peakPeriod: '',
    approvalFlow: [
      { id: 'step-001', role: 'dispatcher', status: 'approved', approver: '张调度', comment: '已申请增加2台高峰加车，缩短发车间隔至3分钟', approvedAt: '2026-06-12T10:30:00Z' },
      { id: 'step-002', role: 'company', status: 'approved', approver: '李经理', comment: '同意加车方案，已协调车辆调度', approvedAt: '2026-06-13T09:15:00Z' },
      { id: 'step-003', role: 'bureau', status: 'pending', approver: '', comment: '', approvedAt: '' },
    ],
  },
  {
    id: 'alert-002',
    routeId: 'route-001',
    routeName: '1路公交',
    city: '北京市',
    district: '朝阳区',
    type: 'load_factor',
    level: 2,
    metric: 108.3,
    threshold: 100,
    triggeredAt: '2026-06-11T09:30:00Z',
    deadline: '2026-06-15T09:30:00Z',
    status: 'processing',
    autoUpgraded: true,
    consecutiveDays: 0,
    peakPeriod: '早高峰',
    approvalFlow: [
      { id: 'step-004', role: 'dispatcher', status: 'approved', approver: '张调度', comment: '早高峰7:30-8:30满载率超标，建议增加区间车', approvedAt: '2026-06-11T11:00:00Z' },
      { id: 'step-005', role: 'company', status: 'pending', approver: '', comment: '', approvedAt: '' },
      { id: 'step-006', role: 'bureau', status: 'pending', approver: '', comment: '', approvedAt: '' },
    ],
  },
  {
    id: 'alert-003',
    routeId: 'route-002',
    routeName: '57路公交',
    city: '北京市',
    district: '海淀区',
    type: 'on_time',
    level: 1,
    metric: 73.8,
    threshold: 75,
    triggeredAt: '2026-06-14T08:00:00Z',
    deadline: '2026-06-16T08:00:00Z',
    status: 'pending',
    autoUpgraded: false,
    consecutiveDays: 2,
    peakPeriod: '',
    approvalFlow: [
      { id: 'step-007', role: 'dispatcher', status: 'pending', approver: '', comment: '', approvedAt: '' },
      { id: 'step-008', role: 'company', status: 'pending', approver: '', comment: '', approvedAt: '' },
      { id: 'step-009', role: 'bureau', status: 'pending', approver: '', comment: '', approvedAt: '' },
    ],
  },
  {
    id: 'alert-004',
    routeId: 'route-007',
    routeName: '44路外环',
    city: '北京市',
    district: '西城区',
    type: 'on_time',
    level: 2,
    metric: 69.8,
    threshold: 75,
    triggeredAt: '2026-06-10T08:00:00Z',
    deadline: '2026-06-14T08:00:00Z',
    status: 'processing',
    autoUpgraded: true,
    consecutiveDays: 5,
    peakPeriod: '',
    approvalFlow: [
      { id: 'step-010', role: 'dispatcher', status: 'approved', approver: '王调度', comment: '西直门拥堵严重，建议调整绕行方案', approvedAt: '2026-06-10T14:20:00Z' },
      { id: 'step-011', role: 'company', status: 'approved', approver: '赵经理', comment: '同意绕行方案，已上报交通局', approvedAt: '2026-06-11T10:45:00Z' },
      { id: 'step-012', role: 'bureau', status: 'approved', approver: '刘局长', comment: '同意临时绕行，注意公示信息', approvedAt: '2026-06-12T16:30:00Z' },
    ],
  },
  {
    id: 'alert-005',
    routeId: 'route-007',
    routeName: '44路外环',
    city: '北京市',
    district: '西城区',
    type: 'load_factor',
    level: 1,
    metric: 115.2,
    threshold: 100,
    triggeredAt: '2026-06-14T09:00:00Z',
    deadline: '2026-06-16T09:00:00Z',
    status: 'pending',
    autoUpgraded: false,
    consecutiveDays: 0,
    peakPeriod: '早高峰',
    approvalFlow: [
      { id: 'step-013', role: 'dispatcher', status: 'pending', approver: '', comment: '', approvedAt: '' },
      { id: 'step-014', role: 'company', status: 'pending', approver: '', comment: '', approvedAt: '' },
      { id: 'step-015', role: 'bureau', status: 'pending', approver: '', comment: '', approvedAt: '' },
    ],
  },
];

export const shanghaiAlerts = buildAlertsForCity(shanghaiRoutes, '上海市', 'sh');
export const guangzhouAlerts = buildAlertsForCity(guangzhouRoutes, '广州市', 'gz');
export const shenzhenAlerts = buildAlertsForCity(shenzhenRoutes, '深圳市', 'sz');

export const mockAlerts: Alert[] = [
  ...beijingAlerts,
  ...shanghaiAlerts,
  ...guangzhouAlerts,
  ...shenzhenAlerts,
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

const buildHeatmapData = (stations: Station[]): HeatmapPoint[] => {
  return stations.map((station) => ({
    stationId: station.id,
    lng: station.lng,
    lat: station.lat,
    value: station.passengerFlow,
    stationName: station.name,
  }));
};

export const beijingHeatmapData = buildHeatmapData(beijingStations);
export const shanghaiHeatmapData = buildHeatmapData(shanghaiStations);
export const guangzhouHeatmapData = buildHeatmapData(guangzhouStations);
export const shenzhenHeatmapData = buildHeatmapData(shenzhenStations);

export const mockHeatmapData: HeatmapPoint[] = [
  ...beijingHeatmapData,
  ...shanghaiHeatmapData,
  ...guangzhouHeatmapData,
  ...shenzhenHeatmapData,
];

const buildOnTimeRanking = (routes: Route[]): RankingItem[] => {
  return [...routes]
    .sort((a, b) => b.onTimeRate - a.onTimeRate)
    .map((route, index) => ({
      id: route.id,
      name: route.name,
      value: route.onTimeRate,
      trend: (Math.random() - 0.5) * 5,
      rank: index + 1,
    }));
};

const buildLoadFactorRanking = (routes: Route[]): RankingItem[] => {
  return [...routes]
    .sort((a, b) => b.loadFactor - a.loadFactor)
    .map((route, index) => ({
      id: route.id,
      name: route.name,
      value: route.loadFactor,
      trend: (Math.random() - 0.5) * 8,
      rank: index + 1,
    }));
};

export const beijingOnTimeRanking = buildOnTimeRanking(beijingRoutes);
export const shanghaiOnTimeRanking = buildOnTimeRanking(shanghaiRoutes);
export const guangzhouOnTimeRanking = buildOnTimeRanking(guangzhouRoutes);
export const shenzhenOnTimeRanking = buildOnTimeRanking(shenzhenRoutes);

export const beijingLoadFactorRanking = buildLoadFactorRanking(beijingRoutes);
export const shanghaiLoadFactorRanking = buildLoadFactorRanking(shanghaiRoutes);
export const guangzhouLoadFactorRanking = buildLoadFactorRanking(guangzhouRoutes);
export const shenzhenLoadFactorRanking = buildLoadFactorRanking(shenzhenRoutes);

export const mockOnTimeRanking: RankingItem[] = buildOnTimeRanking(mockRoutes);
export const mockLoadFactorRanking: RankingItem[] = buildLoadFactorRanking(mockRoutes);

export const mockODMatrix: ODEntry[] = [];
for (let i = 0; i < 8; i++) {
  for (let j = i + 1; j < 8; j++) {
    if (Math.random() > 0.3) {
      mockODMatrix.push({
        origin: beijingStationNames[i],
        destination: beijingStationNames[j],
        count: Math.floor(100 + Math.random() * 900),
      });
    }
  }
}

const buildWeeklyReports = (city: string, onTimeRate: number, loadFactor: number, prefix: string): WeeklyReport[] => {
  return [
    {
      id: `${prefix}-report-2026-w24`,
      weekStart: '2026-06-08',
      weekEnd: '2026-06-14',
      city,
      avgOnTimeRate: onTimeRate,
      onTimeRateYoY: 2.5 + Math.random() * 2,
      avgLoadFactor: loadFactor,
      peakEvents: 10 + Math.floor(Math.random() * 10),
      alertsResolved: 4 + Math.floor(Math.random() * 6),
      recommendations: [
        `建议优化高峰时段运力配置，提升准点率`,
        `关注核心路段拥堵情况，必要时调整线路`,
        `加强调度管理，确保运营秩序稳定`,
      ],
    },
    {
      id: `${prefix}-report-2026-w23`,
      weekStart: '2026-06-01',
      weekEnd: '2026-06-07',
      city,
      avgOnTimeRate: onTimeRate - 3 + Math.random() * 2,
      onTimeRateYoY: 1.5 + Math.random() * 2,
      avgLoadFactor: loadFactor - 3 + Math.random() * 2,
      peakEvents: 8 + Math.floor(Math.random() * 8),
      alertsResolved: 3 + Math.floor(Math.random() * 5),
      recommendations: [
        `部分线路准点率有待提升`,
        `持续优化客流高峰时段的车辆调度`,
      ],
    },
  ];
};

export const beijingWeeklyReports: WeeklyReport[] = [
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

export const shanghaiWeeklyReports = buildWeeklyReports('上海市', 81.3, 82.7, 'sh');
export const guangzhouWeeklyReports = buildWeeklyReports('广州市', 77.2, 86.5, 'gz');
export const shenzhenWeeklyReports = buildWeeklyReports('深圳市', 82.1, 83.9, 'sz');

export const mockWeeklyReports: WeeklyReport[] = [
  ...beijingWeeklyReports,
  ...shanghaiWeeklyReports,
  ...guangzhouWeeklyReports,
  ...shenzhenWeeklyReports,
];

const buildCapacityForecasts = (routes: Route[], prefix: string): CapacityForecast[] => {
  return routes.slice(0, 2).map((route, idx) => ({
    date: '2026-06-20',
    routeId: route.id,
    routeName: route.name,
    expectedDemand: Math.floor(35000 + Math.random() * 40000),
    availableCapacity: Math.floor(30000 + Math.random() * 30000),
    gap: Math.floor(5000 + Math.random() * 15000),
    recommendedSchedules: [
      {
        id: `${prefix}-adj-${String(idx * 2 + 1).padStart(3, '0')}`,
        timeRange: '07:00-09:00',
        originalInterval: 5,
        recommendedInterval: 3,
        additionalVehicles: 2 + Math.floor(Math.random() * 4),
      },
      {
        id: `${prefix}-adj-${String(idx * 2 + 2).padStart(3, '0')}`,
        timeRange: '17:00-19:00',
        originalInterval: 6,
        recommendedInterval: 4,
        additionalVehicles: 2 + Math.floor(Math.random() * 3),
      },
    ],
  }));
};

export const beijingCapacityForecasts: CapacityForecast[] = [
  {
    date: '2026-06-20',
    routeId: 'route-001',
    routeName: '1路公交',
    expectedDemand: 45000,
    availableCapacity: 36000,
    gap: 9000,
    recommendedSchedules: [
      { id: 'adj-001', timeRange: '07:00-09:00', originalInterval: 5, recommendedInterval: 3, additionalVehicles: 4 },
      { id: 'adj-002', timeRange: '17:00-19:00', originalInterval: 6, recommendedInterval: 4, additionalVehicles: 2 },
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
      { id: 'adj-003', timeRange: '08:00-10:00', originalInterval: 4, recommendedInterval: 2, additionalVehicles: 6 },
      { id: 'adj-004', timeRange: '16:00-18:00', originalInterval: 5, recommendedInterval: 3, additionalVehicles: 4 },
    ],
  },
];

export const shanghaiCapacityForecasts = buildCapacityForecasts(shanghaiRoutes, 'sh');
export const guangzhouCapacityForecasts = buildCapacityForecasts(guangzhouRoutes, 'gz');
export const shenzhenCapacityForecasts = buildCapacityForecasts(shenzhenRoutes, 'sz');

export const mockCapacityForecasts: CapacityForecast[] = [
  ...beijingCapacityForecasts,
  ...shanghaiCapacityForecasts,
  ...guangzhouCapacityForecasts,
  ...shenzhenCapacityForecasts,
];

const buildUsers = (city: string, prefix: string): User[] => [
  { id: `${prefix}-user-001`, username: `${prefix}_dispatcher01`, name: '调度员', role: 'dispatcher', city, district: '', permissions: ['routes:view', 'alerts:handle', 'forecast:upload'] },
  { id: `${prefix}-user-002`, username: `${prefix}_company01`, name: '运营经理', role: 'company_admin', city, district: '', permissions: ['routes:manage', 'alerts:review', 'reports:view'] },
  { id: `${prefix}-user-003`, username: `${prefix}_bureau01`, name: '交通局长', role: 'bureau_admin', city, district: '', permissions: ['*'] },
];

export const beijingUsers: User[] = [
  { id: 'user-001', username: 'dispatcher01', name: '张调度', role: 'dispatcher', city: '北京市', district: '朝阳区', permissions: ['routes:view', 'alerts:handle', 'forecast:upload'] },
  { id: 'user-002', username: 'company01', name: '李经理', role: 'company_admin', city: '北京市', district: '', permissions: ['routes:manage', 'alerts:review', 'reports:view'] },
  { id: 'user-003', username: 'bureau01', name: '刘局长', role: 'bureau_admin', city: '北京市', district: '', permissions: ['*'] },
];

export const shanghaiUsers = buildUsers('上海市', 'sh');
export const guangzhouUsers = buildUsers('广州市', 'gz');
export const shenzhenUsers = buildUsers('深圳市', 'sz');

export const mockUsers: User[] = [
  ...beijingUsers,
  ...shanghaiUsers,
  ...guangzhouUsers,
  ...shenzhenUsers,
];

export const generateVehicleGPS = (routeId: string): VehicleGPS[] => {
  const route = mockRoutes.find(r => r.id === routeId);
  if (!route) return [];

  let stations: Station[];
  if (route.city === '北京市') stations = beijingStations;
  else if (route.city === '上海市') stations = shanghaiStations;
  else if (route.city === '广州市') stations = guangzhouStations;
  else stations = shenzhenStations;

  const stationNamesLocal = stations.map(s => s.name);
  const vehicles: VehicleGPS[] = [];
  for (let i = 0; i < route.vehicleCount; i++) {
    const progress = (i / route.vehicleCount) * (stations.length - 1);
    const stationIndex = Math.floor(progress);
    const station = stations[stationIndex] || stations[0];

    vehicles.push({
      vehicleId: `vehicle-${routeId}-${String(i + 1).padStart(3, '0')}`,
      routeId,
      lng: station.lng + (Math.random() - 0.5) * 0.005,
      lat: station.lat + (Math.random() - 0.5) * 0.005,
      speed: Math.floor(15 + Math.random() * 30),
      nextStation: stations[Math.min(stationIndex + 1, stations.length - 1)]?.name || stationNamesLocal[stationNamesLocal.length - 1],
      timestamp: new Date().toISOString(),
    });
  }
  return vehicles;
};

export const mockCurrentUser: User = mockUsers[0];

export const filterRoutesByLocation = (
  routes: Route[],
  city?: string,
  district?: string
): Route[] => {
  return routes.filter((route) => {
    if (city && route.city !== city) return false;
    if (district && route.district !== district) return false;
    return true;
  });
};

export const filterAlertsByLocation = (
  alerts: Alert[],
  city?: string,
  district?: string
): Alert[] => {
  if (!city && !district) return alerts;
  const filteredRouteIds = filterRoutesByLocation(mockRoutes, city, district).map(
    (r) => r.id
  );
  return alerts.filter((alert) => filteredRouteIds.includes(alert.routeId));
};

const getCityStations = (cityName: string): Station[] => {
  switch (cityName) {
    case '北京市':
      return beijingStations;
    case '上海市':
      return shanghaiStations;
    case '广州市':
      return guangzhouStations;
    case '深圳市':
      return shenzhenStations;
    default:
      return beijingStations;
  }
};

export const getStationsForRoute = (route: Route): Station[] => {
  const cityStations = getCityStations(route.city);
  const count = Math.min(route.stationCount, cityStations.length);
  return cityStations.slice(0, count);
};

export const filterHeatmapByLocation = (
  heatmap: HeatmapPoint[],
  city?: string,
  district?: string
): HeatmapPoint[] => {
  if (!city && !district) return heatmap;
  const filteredRoutes = filterRoutesByLocation(mockRoutes, city, district);
  const filteredRouteStationIds = filteredRoutes.flatMap((r) => {
    const cityStations = getCityStations(r.city);
    const count = Math.min(r.stationCount, cityStations.length);
    return cityStations.slice(0, count).map((s) => s.id);
  });
  const uniqueStationIds = [...new Set(filteredRouteStationIds)];
  return heatmap.filter((h) => uniqueStationIds.includes(h.stationId));
};

export const filterRankingByLocation = (
  ranking: RankingItem[],
  city?: string,
  district?: string
): RankingItem[] => {
  if (!city && !district) return ranking;
  const filteredRouteIds = filterRoutesByLocation(mockRoutes, city, district).map(
    (r) => r.id
  );
  return ranking.filter((item) => filteredRouteIds.includes(item.id));
};

export const filterForecastsByLocation = (
  forecasts: CapacityForecast[],
  city?: string,
  district?: string
): CapacityForecast[] => {
  if (!city && !district) return forecasts;
  const filteredRouteIds = filterRoutesByLocation(mockRoutes, city, district).map(
    (r) => r.id
  );
  return forecasts.filter((f) => filteredRouteIds.includes(f.routeId));
};

export const computeCoreMetrics = (
  city?: string,
  district?: string
): CoreMetrics => {
  const filteredRoutes = filterRoutesByLocation(mockRoutes, city, district);
  const filteredAlerts = filterAlertsByLocation(mockAlerts, city, district);
  const totalPassengers = filteredRoutes.reduce((sum, r) => {
    return sum + Math.floor(r.vehicleCount * r.loadFactor * 100);
  }, 0);
  const avgOnTimeRate =
    filteredRoutes.length > 0
      ? filteredRoutes.reduce((sum, r) => sum + r.onTimeRate, 0) /
        filteredRoutes.length
      : 0;
  const avgLoadFactor =
    filteredRoutes.length > 0
      ? filteredRoutes.reduce((sum, r) => sum + r.loadFactor, 0) /
        filteredRoutes.length
      : 0;

  return {
    activeVehicles: filteredRoutes.reduce((sum, r) => sum + r.vehicleCount, 0),
    totalPassengers,
    avgOnTimeRate: Math.round(avgOnTimeRate * 10) / 10,
    avgLoadFactor: Math.round(avgLoadFactor * 10) / 10,
    alertCount: filteredAlerts.filter((a) => a.status !== 'resolved').length,
  };
};

export const filterRoutesByCity = (city: string, district?: string): Route[] => {
  let routes = mockRoutes.filter(r => r.city === city);
  if (district) {
    routes = routes.filter(r => r.district === district);
  }
  return routes;
};

export const filterMetricsByCity = (city: string): CoreMetrics => {
  return cityCoreMetrics[city] || cityCoreMetrics['北京市'];
};

export const filterHeatmapByCity = (city: string): HeatmapPoint[] => {
  switch (city) {
    case '北京市':
      return beijingHeatmapData;
    case '上海市':
      return shanghaiHeatmapData;
    case '广州市':
      return guangzhouHeatmapData;
    case '深圳市':
      return shenzhenHeatmapData;
    default:
      return beijingHeatmapData;
  }
};

export const filterAlertsByCity = (city: string): Alert[] => {
  const cityRoutes = filterRoutesByCity(city);
  const cityRouteIds = new Set(cityRoutes.map(r => r.id));
  return mockAlerts.filter(a => cityRouteIds.has(a.routeId));
};

export type RankingType = 'on_time' | 'load_factor';

export const filterRankingByCity = (city: string, rankingType: RankingType): RankingItem[] => {
  const cityRoutes = filterRoutesByCity(city);
  if (rankingType === 'on_time') {
    return buildOnTimeRanking(cityRoutes);
  } else {
    return buildLoadFactorRanking(cityRoutes);
  }
};

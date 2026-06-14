## 1. 架构设计

```mermaid
flowchart TB
    subgraph "前端层"
        A["React SPA<br/>运营看板/预警中心/线路详情"]
        B["数据可视化<br/>ECharts/热力图"]
        C["状态管理<br/>Zustand"]
    end

    subgraph "后端服务层"
        D["API 网关<br/>Express"]
        E["实时数据服务<br/>WebSocket"]
        F["预警引擎服务"]
        G["报表生成服务"]
        H["运力预测算法"]
    end

    subgraph "数据层"
        I["业务数据库<br/>PostgreSQL"]
        J["时序数据库<br/>InfluxDB (GPS/客流)"]
        K["缓存层<br/>Redis"]
        L["文件存储<br/>Excel/报告文件"]
    end

    subgraph "外部接入"
        M["GPS 数据接口"]
        N["刷卡数据接口"]
        O["调度系统接口"]
    end

    M --> D
    N --> D
    O --> D
    D --> E
    D --> F
    D --> G
    D --> H
    E --> J
    F --> I
    G --> I
    H --> I
    I <--> K
    A <--> D
    B <--> A
    C <--> A
```

## 2. 技术选型

### 2.1 前端技术栈
- **框架**: React 18 + TypeScript
- **构建工具**: Vite 5
- **路由**: React Router DOM 6
- **状态管理**: Zustand
- **UI 组件库**: Tailwind CSS 3 + Headless UI
- **图表库**: ECharts 5
- **图标**: Lucide React
- **HTTP 客户端**: Axios
- **Excel 处理**: SheetJS (xlsx)
- **日期处理**: Day.js

### 2.2 后端技术栈
- **框架**: Express 4 + TypeScript
- **实时通信**: Socket.IO
- **ORM**: Prisma
- **数据库**: PostgreSQL（业务数据）+ 模拟时序数据
- **缓存**: Redis
- **认证**: JWT

### 2.3 开发工具
- **包管理器**: npm
- **代码规范**: ESLint + Prettier
- **类型检查**: TypeScript Strict Mode

## 3. 路由定义

| 路由 | 页面 | 权限要求 |
|------|------|----------|
| `/login` | 登录页 | 公开 |
| `/dashboard` | 运营看板 | 调度员及以上 |
| `/routes` | 线路列表 | 调度员及以上 |
| `/routes/:id` | 线路详情 | 调度员及以上 |
| `/alerts` | 预警中心 | 调度员及以上 |
| `/alerts/:id/approval` | 预警审批 | 对应审批角色 |
| `/forecast` | 运力预测 | 调度员及以上 |
| `/reports` | 运营报告 | 公交公司管理员及以上 |
| `/reports/:id` | 报告详情 | 公交公司管理员及以上 |
| `/admin/users` | 用户管理 | 交通局管理员 |
| `/admin/permissions` | 权限配置 | 交通局管理员 |

## 4. API 接口定义

### 4.1 TypeScript 类型定义

```typescript
// 通用响应
interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

// 核心指标
interface CoreMetrics {
  activeVehicles: number;
  totalPassengers: number;
  avgOnTimeRate: number;
  avgLoadFactor: number;
  alertCount: number;
}

// 线路信息
interface Route {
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

// 站点信息
interface Station {
  id: string;
  name: string;
  sequence: number;
  lng: number;
  lat: number;
  passengerFlow: number;
  avgWaitTime: number;
}

// 预警信息
interface Alert {
  id: string;
  routeId: string;
  routeName: string;
  type: 'on_time' | 'load_factor';
  level: 1 | 2;
  metric: number;
  threshold: number;
  triggeredAt: string;
  deadline: string;
  status: 'pending' | 'processing' | 'approved' | 'resolved';
  approvalFlow: ApprovalStep[];
}

// 审批步骤
interface ApprovalStep {
  id: string;
  role: 'dispatcher' | 'company' | 'bureau';
  status: 'pending' | 'approved' | 'rejected';
  approver: string;
  comment: string;
  approvedAt: string;
}

// 客流数据
interface PassengerFlow {
  stationId: string;
  stationName: string;
  hour: number;
  inbound: number;
  outbound: number;
  timestamp: string;
}

// 车辆GPS
interface VehicleGPS {
  vehicleId: string;
  routeId: string;
  lng: number;
  lat: number;
  speed: number;
  nextStation: string;
  timestamp: string;
}

// 运营报告
interface WeeklyReport {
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

// 运力预测
interface CapacityForecast {
  date: string;
  routeId: string;
  expectedDemand: number;
  availableCapacity: number;
  gap: number;
  recommendedSchedules: ScheduleAdjustment[];
}

interface ScheduleAdjustment {
  id: string;
  timeRange: string;
  originalInterval: number;
  recommendedInterval: number;
  additionalVehicles: number;
}

// 用户信息
interface User {
  id: string;
  username: string;
  name: string;
  role: 'dispatcher' | 'company_admin' | 'bureau_admin';
  city: string;
  district: string;
  permissions: string[];
}
```

### 4.2 核心接口

| 方法 | 路径 | 描述 |
|------|------|------|
| POST | `/api/auth/login` | 用户登录 |
| GET | `/api/dashboard/metrics` | 获取看板核心指标 |
| GET | `/api/dashboard/routes/ranking` | 获取线路排名 |
| GET | `/api/dashboard/heatmap` | 获取热力图数据 |
| GET | `/api/routes` | 获取线路列表 |
| GET | `/api/routes/:id` | 获取线路详情 |
| GET | `/api/routes/:id/stations` | 获取线路站点 |
| GET | `/api/routes/:id/passenger-flow` | 获取客流趋势 |
| GET | `/api/routes/:id/od-matrix` | 获取OD矩阵 |
| GET | `/api/alerts` | 获取预警列表 |
| POST | `/api/alerts/:id/acknowledge` | 确认预警 |
| POST | `/api/alerts/:id/approve` | 提交审批 |
| GET | `/api/forecast/upload-template` | 下载Excel模板 |
| POST | `/api/forecast/upload` | 上传节假日计划 |
| GET | `/api/forecast/:id` | 获取运力预测结果 |
| GET | `/api/reports` | 获取报告列表 |
| GET | `/api/reports/:id` | 获取报告详情 |
| GET | `/api/vehicles/realtime` | 实时车辆位置（WebSocket） |

## 5. 后端架构

```mermaid
flowchart TB
    subgraph "Express 应用层"
        A["中间件层<br/>鉴权/日志/CORS"]
        B["路由层<br/>API 路由定义"]
        C["控制器层<br/>请求处理/响应格式化"]
    end

    subgraph "业务逻辑层"
        D["服务层<br/>预警引擎/报表生成/预测算法"]
        E["数据校验层<br/>DTO 验证/业务规则"]
    end

    subgraph "数据访问层"
        F["Prisma ORM<br/>数据库操作"]
        G["Redis 客户端<br/>缓存管理"]
    end

    subgraph "基础设施"
        H["PostgreSQL<br/>业务数据"]
        I["模拟时序数据<br/>GPS/客流"]
        J["Socket.IO<br/>实时推送"]
    end

    A --> B
    B --> C
    C --> D
    C --> E
    D --> F
    D --> G
    E --> F
    F --> H
    F --> I
    D --> J
```

## 6. 数据模型

### 6.1 ER 图

```mermaid
erDiagram
    USER ||--o{ ALERT : "处理"
    USER ||--o{ APPROVAL_STEP : "审批"
    ROUTE ||--o{ STATION : "包含"
    ROUTE ||--o{ VEHICLE : "运营"
    ROUTE ||--o{ ALERT : "触发"
    ROUTE ||--o{ PASSENGER_FLOW : "产生"
    ROUTE ||--o{ WEEKLY_REPORT : "统计"
    ALERT ||--o{ APPROVAL_STEP : "流转"
    HOLIDAY_PLAN ||--o{ CAPACITY_FORECAST : "生成"

    USER {
        string id PK
        string username
        string name
        string role
        string city
        string district
        string password_hash
    }

    ROUTE {
        string id PK
        string name
        string code
        string city
        string district
        string operator
        int station_count
        int vehicle_count
    }

    STATION {
        string id PK
        string route_id FK
        string name
        int sequence
        decimal lng
        decimal lat
    }

    VEHICLE {
        string id PK
        string route_id FK
        string plate_number
        int capacity
    }

    ALERT {
        string id PK
        string route_id FK
        string type
        int level
        decimal metric
        decimal threshold
        datetime triggered_at
        datetime deadline
        string status
    }

    APPROVAL_STEP {
        string id PK
        string alert_id FK
        string user_id FK
        string role
        string status
        string comment
        datetime approved_at
    }

    PASSENGER_FLOW {
        string id PK
        string route_id FK
        string station_id FK
        int hour
        int inbound
        int outbound
        date record_date
    }

    WEEKLY_REPORT {
        string id PK
        string route_id FK
        date week_start
        date week_end
        decimal avg_on_time_rate
        decimal on_time_rate_yoy
        int peak_events
        text recommendations
    }

    HOLIDAY_PLAN {
        string id PK
        string uploader_id FK
        date start_date
        date end_date
        string file_name
        string status
    }

    CAPACITY_FORECAST {
        string id PK
        string plan_id FK
        string route_id FK
        date forecast_date
        int expected_demand
        int available_capacity
        int gap
        text recommendations
    }
```

### 6.2 核心业务规则

1. **准点率预警规则**：连续3天准点率 < 75% 触发一级预警，2日内未改善升级为二级预警
2. **满载率预警规则**：早高峰（7:00-9:00）满载率 > 100% 触发一级预警，2日内未改善升级为二级预警
3. **三级审批流程**：调度员提交 → 公交公司复核 → 交通局批准
4. **权限范围**：市级管理员查看全市数据，区级管理员查看本区数据，线路级仅查看指定线路
5. **数据刷新频率**：GPS数据每10秒更新，客流数据每5分钟聚合，指标计算每小时执行

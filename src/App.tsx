import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useAuthStore } from './store/useAuthStore';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import RoutesPage from './pages/Routes';
import RouteDetail from './pages/RouteDetail';
import Alerts from './pages/Alerts';
import Forecast from './pages/Forecast';
import Reports from './pages/Reports';
import UsersPage from './pages/Users';
import type { User } from '../shared/types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRoles?: string[];
}

const ProtectedRoute = ({ children, requiredRoles = [] }: ProtectedRouteProps) => {
  const { isAuthenticated, token, user, isLoading } = useAuthStore();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setChecking(false), 500);
    return () => clearTimeout(timer);
  }, []);

  if (checking || isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
      </div>
    );
  }

  return <>{children}</>;
};

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route
          path="/"
          element={
            <Layout title="运营看板" subtitle="实时监控公交运营状态" />
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
        </Route>

        <Route
          path="/routes"
          element={
            <Layout title="线路管理" subtitle="查看和管理所有公交线路" />
          }
        >
          <Route index element={<RoutesPage />} />
          <Route path=":id" element={<RouteDetail />} />
        </Route>

        <Route
          path="/alerts"
          element={
            <Layout title="预警中心" subtitle="处理和跟踪运营预警信息" />
          }
        >
          <Route index element={<Alerts />} />
        </Route>

        <Route
          path="/forecast"
          element={
            <Layout title="运力预测" subtitle="节假日运力预测与调度方案推荐" />
          }
        >
          <Route index element={<Forecast />} />
        </Route>

        <Route
          path="/reports"
          element={
            <Layout title="运营报告" subtitle="每周自动生成的运营分析报告" />
          }
        >
          <Route index element={<Reports />} />
        </Route>

        <Route
          path="/users"
          element={
            <Layout title="用户管理" subtitle="管理系统用户和权限配置" />
          }
        >
          <Route index element={<UsersPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
};

export default App;

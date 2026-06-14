import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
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

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRoles?: string[];
}

const ProtectedRoute = ({ children, requiredRoles = [] }: ProtectedRouteProps) => {
  const { isAuthenticated, token, user } = useAuthStore();
  const location = useLocation();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setChecking(false), 300);
    return () => clearTimeout(timer);
  }, []);

  if (checking) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
      </div>
    );
  }

  if (!isAuthenticated || !token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRoles.length > 0 && user && !requiredRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

const App = () => {
  const { isAuthenticated } = useAuthStore();

  return (
    <Router>
      <Routes>
        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <Login />
            )
          }
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Layout title="运营看板" subtitle="实时监控公交运营状态">
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/routes"
          element={
            <ProtectedRoute>
              <Layout title="线路管理" subtitle="查看和管理所有公交线路">
                <RoutesPage />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/routes/:id"
          element={
            <ProtectedRoute>
              <Layout title="线路详情" subtitle="查看线路站点客流和运营数据">
                <RouteDetail />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/alerts"
          element={
            <ProtectedRoute>
              <Layout title="预警中心" subtitle="处理和跟踪运营预警信息">
                <Alerts />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/forecast"
          element={
            <ProtectedRoute requiredRoles={['dispatcher', 'company_admin', 'bureau_admin']}>
              <Layout title="运力预测" subtitle="节假日运力预测与调度方案推荐">
                <Forecast />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/reports"
          element={
            <ProtectedRoute requiredRoles={['company_admin', 'bureau_admin']}>
              <Layout title="运营报告" subtitle="每周自动生成的运营分析报告">
                <Reports />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/users"
          element={
            <ProtectedRoute requiredRoles={['bureau_admin']}>
              <Layout title="用户管理" subtitle="管理系统用户和权限配置">
                <UsersPage />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
};

export default App;

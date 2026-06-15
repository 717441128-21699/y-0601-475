import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Route,
  AlertTriangle,
  CalendarRange,
  FileBarChart,
  Users,
  LogOut,
  Bus,
} from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { getRoleLabel } from '../../utils/format';

const navItems = [
  { path: '/dashboard', label: '运营看板', icon: LayoutDashboard, allowedRoles: ['dispatcher', 'company_admin', 'bureau_admin'] },
  { path: '/routes', label: '线路管理', icon: Route, allowedRoles: ['dispatcher', 'company_admin', 'bureau_admin'] },
  { path: '/alerts', label: '预警中心', icon: AlertTriangle, allowedRoles: ['dispatcher', 'company_admin', 'bureau_admin'] },
  { path: '/forecast', label: '运力预测', icon: CalendarRange, allowedRoles: ['dispatcher', 'company_admin', 'bureau_admin'] },
  { path: '/reports', label: '运营报告', icon: FileBarChart, allowedRoles: ['company_admin', 'bureau_admin'] },
  { path: '/users', label: '用户管理', icon: Users, allowedRoles: ['bureau_admin'] },
];

const Sidebar = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const filteredNavItems = navItems.filter(item => {
    if (!user) {
      return false;
    }
    if (item.allowedRoles) {
      return item.allowedRoles.includes(user.role);
    }
    return true;
  });

  return (
    <div className="w-64 bg-neutral-800 text-white h-screen flex flex-col fixed left-0 top-0">
      <div className="p-5 border-b border-neutral-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-500 rounded-lg flex items-center justify-center">
            <Bus className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold">公交运营平台</h1>
            <p className="text-xs text-neutral-400">全国客运分析系统</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 py-4 overflow-y-auto">
        {filteredNavItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-5 py-3 text-sm transition-all duration-200 ${
                isActive
                  ? 'bg-primary-500 text-white border-r-4 border-primary-300'
                  : 'text-neutral-300 hover:bg-neutral-700 hover:text-white'
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-neutral-700">
        {user && (
          <div className="mb-4">
            <p className="text-sm font-medium">{user.name}</p>
            <p className="text-xs text-neutral-400">{getRoleLabel(user.role)}</p>
            <p className="text-xs text-neutral-500">{user.city}</p>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-4 py-2 text-sm text-neutral-300 hover:bg-neutral-700 hover:text-white rounded transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>退出登录</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;

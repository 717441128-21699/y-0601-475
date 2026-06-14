import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bus, Lock, User, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';

const Login = () => {
  const [username, setUsername] = useState('dispatcher01');
  const [password, setPassword] = useState('123456');
  const { login, isLoading, error, isAuthenticated, clearError } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    await login({ username, password });
    
    const state = useAuthStore.getState();
    if (state.isAuthenticated || localStorage.getItem('auth_token')) {
      window.location.href = '/dashboard';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-20 w-72 h-72 bg-primary-500 rounded-full opacity-10 blur-3xl"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-primary-400 rounded-full opacity-10 blur-3xl"></div>
      </div>

      <div className="relative w-full max-w-md">
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-2xl shadow-xl mb-6">
            <Bus className="w-10 h-10 text-primary-500" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">公交客运运营平台</h1>
          <p className="text-primary-200">全国性公交运营与客流分析系统</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8 animate-fade-in">
          <h2 className="text-xl font-bold text-neutral-800 mb-6 text-center">账号登录</h2>

          {error && (
            <div className="mb-4 p-3 bg-danger-50 border border-danger-200 rounded-lg flex items-center gap-2 text-danger-700 text-sm">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                用户名
              </label>
              <div className="relative">
                <User className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="input-field pl-10"
                  placeholder="请输入用户名"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                密码
              </label>
              <div className="relative">
                <Lock className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pl-10"
                  placeholder="请输入密码"
                  required
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-neutral-600">
                <input type="checkbox" className="w-4 h-4 text-primary-500 rounded" />
                <span>记住密码</span>
              </label>
              <a href="#" className="text-primary-500 hover:text-primary-600">
                忘记密码？
              </a>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary py-3 text-base font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? '登录中...' : '登录'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-neutral-200">
            <p className="text-xs text-neutral-500 text-center mb-3">测试账号</p>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="p-2 bg-neutral-50 rounded text-center">
                <p className="font-medium text-neutral-700">调度员</p>
                <p className="text-neutral-500">dispatcher01</p>
              </div>
              <div className="p-2 bg-neutral-50 rounded text-center">
                <p className="font-medium text-neutral-700">公司管理</p>
                <p className="text-neutral-500">company01</p>
              </div>
              <div className="p-2 bg-neutral-50 rounded text-center">
                <p className="font-medium text-neutral-700">交通局</p>
                <p className="text-neutral-500">bureau01</p>
              </div>
            </div>
            <p className="text-xs text-neutral-400 text-center mt-2">默认密码: 123456</p>
          </div>
        </div>

        <p className="text-center text-primary-300 text-sm mt-6">
          © 2026 全国公交客运运营平台 版权所有
        </p>
      </div>
    </div>
  );
};

export default Login;

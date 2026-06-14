import { Bell, Search, Clock, MapPin } from 'lucide-react';
import { useState, useEffect } from 'react';
import { formatDateTime } from '../../utils/format';
import { useAppStore } from '../../store/useAppStore';
import { useAuthStore } from '../../store/useAuthStore';

interface HeaderProps {
  title: string;
  subtitle?: string;
}

const Header = ({ title, subtitle }: HeaderProps) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const { selectedCity, setSelectedCity } = useAppStore();
  const { user } = useAuthStore();

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const allCities = ['北京市', '上海市', '广州市', '深圳市', '杭州市', '成都市'];

  const availableCities = user?.role === 'bureau_admin'
    ? allCities
    : user?.city
      ? [user.city]
      : allCities;

  useEffect(() => {
    if (user?.city && !allCities.includes(selectedCity)) {
      setSelectedCity(user.city);
    }
  }, [user, selectedCity, setSelectedCity]);

  return (
    <header className="bg-white border-b border-neutral-200 px-6 py-4 sticky top-0 z-40">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-xl font-bold text-neutral-800">{title}</h2>
            {subtitle && (
              <span className="text-sm text-neutral-500">{subtitle}</span>
            )}
          </div>
          <div className="flex items-center gap-4 text-sm text-neutral-500">
            <div className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="border-none bg-transparent focus:outline-none cursor-pointer text-neutral-600"
              >
                {availableCities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{formatDateTime(currentTime)}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              placeholder="搜索线路、站点..."
              className="pl-10 pr-4 py-2 bg-neutral-100 border-none rounded-lg w-64 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all"
            />
          </div>

          <button className="relative p-2 text-neutral-600 hover:text-primary-500 hover:bg-primary-50 rounded-lg transition-colors">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-danger-500 rounded-full"></span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;

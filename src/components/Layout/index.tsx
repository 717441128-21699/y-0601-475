import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

interface LayoutProps {
  title: string;
  subtitle?: string;
}

const Layout = ({ title, subtitle }: LayoutProps) => {
  return (
    <div className="min-h-screen bg-neutral-100">
      <Sidebar />
      <div className="ml-64">
        <Header title={title} subtitle={subtitle} />
        <main className="p-6 animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;

import { Outlet } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';

const Layout = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Sidebar />
      <main className="flex-1 pt-14 sm:pt-16 px-2 sm:px-4">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
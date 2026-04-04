import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

const MainLayout = () => {
  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-blue-500/30">
      <Sidebar />
      <div className="flex flex-col flex-1 relative min-w-0">
        <main className="flex-1 p-8 lg:p-12 overflow-y-auto w-full relative">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;

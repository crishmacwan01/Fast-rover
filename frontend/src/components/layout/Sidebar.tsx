import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Image, Database, Map } from 'lucide-react';

const Sidebar = () => {
  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Segmentation', path: '/segmentation', icon: Image },
    { name: 'Pathfinding', path: '/pathfinding', icon: Map },
  ];

  return (
    <aside className="w-72 bg-slate-900/50 backdrop-blur-xl border-r border-slate-800/60 min-h-screen flex flex-col transition-all duration-300">
      <div className="flex items-center gap-4 p-8 border-b border-slate-800/60 shadow-[0_10px_30px_rgba(0,0,0,0.2)] z-10">
        <div className="p-2.5 bg-gradient-to-br from-blue-500/20 to-indigo-500/20 rounded-xl border border-blue-500/30 shadow-inner">
          <Database className="w-8 h-8 text-blue-400" />
        </div>
        <h2 className="text-2xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-400 tracking-tight">
          Lunar AI
        </h2>
      </div>
      
      <nav className="flex-1 p-6 flex flex-col gap-3">
        <div className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2 px-2">Menu</div>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `group flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 font-semibold ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600/10 to-indigo-600/10 text-blue-400 border border-blue-500/20 shadow-[0_0_20px_rgba(59,130,246,0.15)] ring-1 ring-white/5'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`
              }
            >
              <Icon className={`w-5 h-5 transition-transform duration-300 group-hover:scale-110 group-active:scale-95 text-slate-400`} />
              <span className="text-[15px]">{item.name}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;

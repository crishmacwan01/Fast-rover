import { Settings as SettingsIcon, Shield, Bell, Wrench } from 'lucide-react';

const Settings = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header>
        <h1 className="text-3xl font-bold text-slate-100">Settings</h1>
        <p className="text-slate-400 mt-2">Manage your project configuration and preferences.</p>
      </header>

      <div className="grid gap-6">
        {[
          { icon: SettingsIcon, title: 'General Configuration', desc: 'Update system name, defaults, and primary endpoints.', color: 'text-blue-500' },
          { icon: Shield, title: 'Security & Access', desc: 'Manage API keys, user roles, and access controls.', color: 'text-emerald-500' },
          { icon: Bell, title: 'Notifications', desc: 'Configure email and webhook alerts for system events.', color: 'text-purple-500' },
          { icon: Wrench, title: 'Model Maintenance', desc: 'Reload U-Net weights or connect to new model servers.', color: 'text-orange-500' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 p-6 rounded-2xl flex items-start gap-4 transition-all cursor-pointer">
              <div className="p-3 bg-slate-900 rounded-xl border border-slate-700">
                <Icon className={`w-6 h-6 ${item.color}`} />
              </div>
              <div className="flex flex-col">
                <h3 className="text-lg font-medium text-slate-200">{item.title}</h3>
                <p className="text-slate-400 text-sm mt-1">{item.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Settings;

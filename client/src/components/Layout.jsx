import { LayoutDashboard, History, Webhook, Settings, Bitcoin } from 'lucide-react';

const navItems = [
  { id: 'trades', label: 'Active Trades', icon: LayoutDashboard },
  { id: 'history', label: 'Trade History', icon: History },
  { id: 'webhooks', label: 'Webhook Events', icon: Webhook },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Layout({ children, activeView, onNavigate }) {
  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className="w-56 bg-slate-800 border-r border-slate-700 flex flex-col flex-shrink-0">
        <div className="p-4 border-b border-slate-700 flex items-center gap-2">
          <Bitcoin className="text-orange-400" size={22} />
          <span className="font-bold text-white text-lg">Noones</span>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activeView === id
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:bg-slate-700 hover:text-white'
              }`}
            >
              <Icon size={17} />
              {label}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t border-slate-700 text-xs text-slate-500 text-center">
          P2P Trading Dashboard
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto bg-slate-900 p-6">
        {children}
      </main>
    </div>
  );
}

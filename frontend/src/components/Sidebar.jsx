import React from 'react'
import { LayoutDashboard, Beaker, BarChart3, Binary, Layers, FileDown, Settings, LogOut, User } from 'lucide-react'

export default function Sidebar({ currentTab, setCurrentTab, user, onLogout }) {
  const menuItems = [
    { id: 'overview', name: 'Overview', icon: LayoutDashboard },
    { id: 'experiments', name: 'Experiments', icon: Beaker },
    { id: 'analytics', name: 'Analytics', icon: BarChart3 },
    { id: 'statistics', name: 'Statistics', icon: Binary },
    { id: 'segments', name: 'Segments', icon: Layers },
    { id: 'reports', name: 'Reports', icon: FileDown },
    { id: 'settings', name: 'Settings', icon: Settings },
  ]

  return (
    <aside className="w-64 bg-slate-900/60 border-r border-slate-800 flex flex-col h-screen fixed left-0 top-0 backdrop-blur-md z-30 transition-all duration-300">
      {/* Brand Header */}
      <div className="flex items-center gap-2.5 px-6 py-6 border-b border-slate-800">
        <div className="p-1.5 bg-indigo-600 rounded-lg shadow-md shadow-indigo-600/10">
          <Beaker className="w-5 h-5 text-white" />
        </div>
        <span className="text-lg font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
          ExperimentIQ
        </span>
      </div>

      {/* Menu Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = currentTab === item.id
          return (
            <button
              key={item.id}
              onClick={() => setCurrentTab(item.id)}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                isActive
                  ? 'bg-indigo-605/15 border-l-2 border-indigo-500 text-indigo-400 font-semibold shadow-inner'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850/40'
              }`}
            >
              <Icon className={`w-4.5 h-4.5 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`} />
              <span>{item.name}</span>
            </button>
          )
        })}
      </nav>

      {/* User Session Profile */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/20">
        <div className="flex items-center gap-3 px-2 py-1.5">
          <div className="w-9 h-9 rounded-full bg-indigo-650 flex items-center justify-center text-white border border-indigo-500/20 shadow-md">
            <User className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-bold text-slate-200 truncate">
              {user?.full_name || 'Guest User'}
            </h4>
            <span className="text-xs text-slate-500 truncate block">
              {user?.email || 'guest@example.com'}
            </span>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 mt-3 px-3 py-2 text-xs font-semibold text-rose-450 hover:text-rose-300 bg-rose-500/5 hover:bg-rose-500/10 border border-rose-500/10 hover:border-rose-500/20 rounded-lg transition-all cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out Workspace</span>
        </button>
      </div>
    </aside>
  )
}

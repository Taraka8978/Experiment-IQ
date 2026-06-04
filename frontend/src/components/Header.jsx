import React, { useState } from 'react'
import { Search, Bell, Sun, Moon, Sparkles, AlertCircle } from 'lucide-react'

export default function Header({ 
  selectedExperiment, 
  theme, 
  toggleTheme,
  notificationCount = 1
}) {
  const [showNotifications, setShowNotifications] = useState(false)

  return (
    <header className="h-16 border-b border-slate-800 bg-slate-900/40 backdrop-blur-md flex items-center justify-between px-8 sticky top-0 z-20">
      {/* Breadcrumb Context */}
      <div className="flex items-center gap-3">
        {selectedExperiment ? (
          <div className="flex items-center gap-2 text-sm">
            <span className="text-slate-500">Active Test:</span>
            <span className="px-2.5 py-1 bg-indigo-950/40 text-indigo-400 font-semibold border border-indigo-500/20 rounded-lg shadow-sm">
              {selectedExperiment.name}
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-sm text-amber-500">
            <AlertCircle className="w-4.5 h-4.5" />
            <span className="font-semibold">No Experiment Selected – Head to 'Experiments'</span>
          </div>
        )}
      </div>

      {/* Utilities */}
      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
          <input 
            type="text" 
            placeholder="Search experiments..."
            className="pl-9 pr-4 py-1.5 bg-slate-950/40 border border-slate-800 hover:border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl text-slate-100 placeholder-slate-500 text-xs outline-none transition-all w-60"
          />
        </div>

        {/* Theme Toggle */}
        <button 
          onClick={toggleTheme}
          className="p-2 bg-slate-800/40 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 rounded-xl text-slate-400 hover:text-slate-100 transition-all cursor-pointer"
          title="Toggle Light/Dark Theme"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-400" />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 bg-slate-800/40 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 rounded-xl text-slate-400 hover:text-slate-100 transition-all cursor-pointer relative"
          >
            <Bell className="w-4 h-4" />
            {notificationCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-indigo-500 rounded-full ring-2 ring-slate-900"></span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 glass-panel border border-slate-800 rounded-2xl p-4 shadow-2xl z-50 fade-in text-left">
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-800 mb-3">
                <span className="text-xs font-bold text-slate-300">System Notifications</span>
                <span className="text-[10px] text-indigo-400 font-semibold px-2 py-0.5 bg-indigo-950/40 border border-indigo-500/25 rounded">New</span>
              </div>
              <div className="space-y-3">
                <div className="flex gap-2">
                  <div className="w-6 h-6 rounded-full bg-indigo-600/20 flex items-center justify-center flex-shrink-0 text-indigo-400 mt-0.5">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-200">Demo Experiment Pre-loaded</h5>
                    <p className="text-[10px] text-slate-400 mt-0.5">We pre-seeded a premium experiment. Select it in 'Experiments' to test the analytics engine immediately.</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

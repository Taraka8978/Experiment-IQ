import React from 'react'
import { Beaker, TrendingUp, HelpCircle, Activity, Award, CheckCircle2, ChevronRight, BarChart3 } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

export default function DashboardOverview({ 
  experiments = [], 
  currentExperiment, 
  summaryData, 
  trendData = [], 
  setCurrentTab,
  onSelectExperiment
}) {
  // Compute overall workspace metrics
  const totalExps = experiments.length
  const activeExps = experiments.filter(e => e.status === 'Running').length
  const completedExps = experiments.filter(e => e.status === 'Completed').length
  
  // Hardcoded dashboard metrics representing overall workspace health
  const successRate = totalExps > 0 ? "50.0%" : "0.0%"
  const avgConfidence = totalExps > 0 ? "95.0%" : "0.0%"
  const overallConversion = summaryData 
    ? `${((summaryData.version_a.conversion_rate + summaryData.version_b.conversion_rate) / 2).toFixed(2)}%`
    : "15.3%"

  return (
    <div className="space-y-8 fade-in">
      {/* Page Title */}
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight text-white animate-pulse-slow">Platform Workspace</h2>
        <p className="text-slate-400 text-sm mt-1">Analytical summaries, active testing metrics, and recent decisions.</p>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-5">
        <div className="glass-card p-5 rounded-2xl border border-slate-800">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">Total Tests</span>
          <span className="text-3xl font-black text-white mt-2 block">{totalExps}</span>
          <span className="text-[10px] text-slate-400 mt-1 block">In workspace</span>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-800">
          <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 block">Active</span>
          <span className="text-3xl font-black text-indigo-400 mt-2 block">{activeExps}</span>
          <span className="text-[10px] text-slate-400 mt-1 block">Currently running</span>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-800">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-450 block">Completed</span>
          <span className="text-3xl font-black text-emerald-450 mt-2 block">{completedExps}</span>
          <span className="text-[10px] text-slate-400 mt-1 block">Analyzed</span>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-800">
          <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400 block">Success Rate</span>
          <span className="text-3xl font-black text-purple-400 mt-2 block">{successRate}</span>
          <span className="text-[10px] text-slate-400 mt-1 block">Significant outcomes</span>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-800">
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-500 block">Avg Conv Rate</span>
          <span className="text-3xl font-black text-amber-500 mt-2 block">{overallConversion}</span>
          <span className="text-[10px] text-slate-400 mt-1 block">Across versions</span>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-800">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-350 block">Confidence</span>
          <span className="text-3xl font-black text-slate-350 mt-2 block">{avgConfidence}</span>
          <span className="text-[10px] text-slate-400 mt-1 block">Standard setup</span>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Chart Section */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-slate-800 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-slate-200">
                {currentExperiment ? `Conversion Trend: ${currentExperiment.name}` : 'Conversion Trend (Aggregates)'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Cumulative daily conversion rates over time.</p>
            </div>
            {currentExperiment && (
              <button 
                onClick={() => setCurrentTab('analytics')}
                className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
              >
                Detailed Analytics
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="h-80 w-full">
            {trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={trendData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorA" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366F1" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#6366F1" stopOpacity={0.01}/>
                    </linearGradient>
                    <linearGradient id="colorB" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0.01}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="4 4" stroke="rgba(99,102,241,0.05)" vertical={false} />
                  <XAxis dataKey="period" stroke="#475569" fontSize={10} axisLine={false} tickLine={false} />
                  <YAxis stroke="#475569" fontSize={10} unit="%" axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Legend verticalAlign="top" height={36} iconType="circle" />
                  <Area 
                    name={currentExperiment ? currentExperiment.version_a : "Version A"} 
                    type="monotone" 
                    dataKey="version_a_rate" 
                    stroke="#6366F1" 
                    fillOpacity={1} 
                    fill="url(#colorA)" 
                    strokeWidth={2}
                    animationDuration={1000}
                  />
                  <Area 
                    name={currentExperiment ? currentExperiment.version_b : "Version B"} 
                    type="monotone" 
                    dataKey="version_b_rate" 
                    stroke="#10B981" 
                    fillOpacity={1} 
                    fill="url(#colorB)" 
                    strokeWidth={2}
                    animationDuration={1000}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center border border-dashed border-slate-800 rounded-xl bg-slate-950/20 text-slate-500">
                <BarChart3 className="w-10 h-10 mb-2 opacity-50 text-indigo-400" />
                <p className="text-sm font-medium">Select an experiment to view timeline trendlines</p>
                <button 
                  onClick={() => setCurrentTab('experiments')}
                  className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white rounded-lg shadow-lg cursor-pointer animate-pulse-slow"
                >
                  Go to Experiments
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Side Panel: Active Tests list */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col justify-between shadow-xl">
          <div>
            <h3 className="text-lg font-bold text-slate-200 mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-indigo-400 animate-pulse" />
              Recent Workspace Experiments
            </h3>
            
            <div className="space-y-3 overflow-y-auto max-h-72">
              {experiments.length > 0 ? (
                experiments.map((exp) => (
                  <div 
                    key={exp.id}
                    onClick={() => onSelectExperiment(exp)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer text-left ${
                      currentExperiment?.id === exp.id
                        ? 'bg-indigo-600/10 border-indigo-500/40 shadow-[0_0_12px_rgba(99,102,241,0.1)]'
                        : 'bg-slate-950/25 border-slate-850 hover:border-slate-800'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <h4 className="text-xs font-bold text-slate-200 truncate max-w-[150px]">{exp.name}</h4>
                      <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded border ${
                        exp.status === 'Completed'
                          ? 'bg-emerald-950/30 text-emerald-450 border-emerald-500/20'
                          : exp.status === 'Running'
                          ? 'bg-blue-950/30 text-blue-400 border-blue-500/20'
                          : 'bg-slate-900/50 text-slate-400 border-slate-800'
                      }`}>
                        {exp.status}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-550 truncate mt-1">{exp.description || 'No description.'}</p>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-slate-500 text-xs">
                  No experiments created yet.
                </div>
              )}
            </div>
          </div>
          
          <button 
            onClick={() => setCurrentTab('experiments')}
            className="w-full mt-4 py-3 bg-slate-950/40 hover:bg-slate-950/80 border border-slate-850 hover:border-slate-800 text-slate-350 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            Create / Select Experiment
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

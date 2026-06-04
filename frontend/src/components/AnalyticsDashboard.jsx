import React from 'react'
import { ArrowUpRight, ArrowDownRight, Users, Sparkles, DollarSign, Target, Percent } from 'lucide-react'
import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

export default function AnalyticsDashboard({ summary }) {
  if (!summary) {
    return (
      <div className="text-center py-20 border border-dashed border-slate-800 bg-slate-950/15 rounded-2xl p-8 max-w-lg mx-auto text-slate-500 fade-in">
        <Target className="w-12 h-12 mb-3 text-indigo-400 opacity-60 mx-auto animate-pulse" />
        <h3 className="text-sm font-bold text-slate-350">Data Analysis Pending</h3>
        <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
          Please select an experiment that has dataset rows populated to initialize A/B charts.
        </p>
      </div>
    )
  }

  const { version_a, version_b, conversion_uplift, revenue_uplift, absolute_conversion_diff } = summary

  const isConvPositive = conversion_uplift > 0
  const isRevPositive = revenue_uplift > 0

  // Chart data for conversion rates A vs B
  const conversionChartData = [
    { name: 'Version A (Control)', rate: parseFloat(version_a.conversion_rate.toFixed(3)), fill: 'url(#gradA)' },
    { name: 'Version B (Variant)', rate: parseFloat(version_b.conversion_rate.toFixed(3)), fill: 'url(#gradB)' }
  ]

  // Chart data for ARPU A vs B
  const arpuChartData = [
    { name: 'Version A (Control)', arpu: parseFloat(version_a.avg_revenue_per_user.toFixed(4)), fill: 'url(#gradC)' },
    { name: 'Version B (Variant)', arpu: parseFloat(version_b.avg_revenue_per_user.toFixed(4)), fill: 'url(#gradD)' }
  ]

  return (
    <div className="space-y-8 fade-in text-left">
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight text-white">Performance Analytics</h2>
        <p className="text-slate-400 text-sm mt-1">Detailed performance metrics comparing Control and Variant user behaviors.</p>
      </div>

      {/* KPI Comparison Row */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Visitors Card */}
        <div className="glass-card p-6 rounded-2xl border border-slate-800 flex justify-between items-start">
          <div className="space-y-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">Total Traffic</span>
            <div className="text-3xl font-black text-white">{summary.total_visitors.toLocaleString()}</div>
            <div className="text-[10px] text-slate-450 space-y-0.5 mt-2">
              <div className="flex justify-between w-40"><span>A (Control):</span> <span className="font-semibold text-slate-350">{version_a.visitors.toLocaleString()}</span></div>
              <div className="flex justify-between w-40"><span>B (Variant):</span> <span className="font-semibold text-slate-350">{version_b.visitors.toLocaleString()}</span></div>
            </div>
          </div>
          <div className="p-3 bg-slate-950/40 text-slate-450 border border-slate-800 rounded-xl">
            <Users className="w-5 h-5" />
          </div>
        </div>

        {/* Conversion Rate Card */}
        <div className="glass-card p-6 rounded-2xl border border-slate-800 flex justify-between items-start">
          <div className="space-y-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 block">Conversion Uplift</span>
            <div className="flex items-center gap-1.5">
              <div className="text-3xl font-black text-white">{isConvPositive ? '+' : ''}{conversion_uplift.toFixed(2)}%</div>
              <div className={`flex items-center text-[10px] font-black px-1.5 py-0.5 rounded border ${
                isConvPositive 
                  ? 'bg-emerald-950/20 text-emerald-450 border-emerald-500/10' 
                  : 'bg-rose-950/20 text-rose-450 border-rose-500/10'
              }`}>
                {isConvPositive ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                <span>{isConvPositive ? 'Increase' : 'Decrease'}</span>
              </div>
            </div>
            <div className="text-[10px] text-slate-450 space-y-0.5 mt-2">
              <div className="flex justify-between w-40"><span>A Rate:</span> <span className="font-semibold text-slate-350">{version_a.conversion_rate.toFixed(3)}%</span></div>
              <div className="flex justify-between w-40"><span>B Rate:</span> <span className="font-semibold text-slate-350">{version_b.conversion_rate.toFixed(3)}%</span></div>
            </div>
          </div>
          <div className="p-3 bg-indigo-950/20 text-indigo-450 border border-indigo-500/15 rounded-xl">
            <Percent className="w-5 h-5" />
          </div>
        </div>

        {/* Revenue Lift Card */}
        <div className="glass-card p-6 rounded-2xl border border-slate-800 flex justify-between items-start">
          <div className="space-y-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-450 block">Revenue Impact (ARPU)</span>
            <div className="flex items-center gap-1.5">
              <div className="text-3xl font-black text-white">{isRevPositive ? '+' : ''}{revenue_uplift.toFixed(2)}%</div>
              <div className={`flex items-center text-[10px] font-black px-1.5 py-0.5 rounded border ${
                isRevPositive 
                  ? 'bg-emerald-950/20 text-emerald-450 border-emerald-500/10' 
                  : 'bg-rose-950/20 text-rose-450 border-rose-500/10'
              }`}>
                {isRevPositive ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                <span>Lift</span>
              </div>
            </div>
            <div className="text-[10px] text-slate-450 space-y-0.5 mt-2">
              <div className="flex justify-between w-40"><span>A ARPU:</span> <span className="font-semibold text-slate-350">${version_a.avg_revenue_per_user.toFixed(3)}</span></div>
              <div className="flex justify-between w-40"><span>B ARPU:</span> <span className="font-semibold text-slate-350">${version_b.avg_revenue_per_user.toFixed(3)}</span></div>
            </div>
          </div>
          <div className="p-3 bg-emerald-950/20 text-emerald-450 border border-emerald-500/15 rounded-xl">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Visual Analytics Charts Grid */}
      <div className="grid md:grid-cols-2 gap-8">
        {/* Conversion Rate comparison chart */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 shadow-xl">
          <h3 className="text-lg font-bold text-slate-200 mb-6">Conversion Rate Comparison (%)</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={conversionChartData}
                margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                barSize={45}
              >
                <defs>
                  <linearGradient id="gradA" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#818CF8" />
                    <stop offset="100%" stopColor="#4F46E5" />
                  </linearGradient>
                  <linearGradient id="gradB" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#34D399" />
                    <stop offset="100%" stopColor="#059669" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" stroke="rgba(99,102,241,0.05)" vertical={false} />
                <XAxis dataKey="name" stroke="#475569" fontSize={10} axisLine={false} tickLine={false} />
                <YAxis stroke="#475569" fontSize={10} unit="%" axisLine={false} tickLine={false} />
                <Tooltip formatter={(value) => [`${value}%`, 'Conversion Rate']} />
                <Bar dataKey="rate" radius={[6, 6, 0, 0]} animationDuration={800}>
                  {conversionChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ARPU Comparison chart */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 shadow-xl">
          <h3 className="text-lg font-bold text-slate-200 mb-6">Average Revenue Per User (ARPU)</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={arpuChartData}
                margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                barSize={45}
              >
                <defs>
                  <linearGradient id="gradC" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#A78BFA" />
                    <stop offset="100%" stopColor="#7C3AED" />
                  </linearGradient>
                  <linearGradient id="gradD" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2DD4BF" />
                    <stop offset="100%" stopColor="#0D9488" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" stroke="rgba(99,102,241,0.05)" vertical={false} />
                <XAxis dataKey="name" stroke="#475569" fontSize={10} axisLine={false} tickLine={false} />
                <YAxis stroke="#475569" fontSize={10} prefix="$" axisLine={false} tickLine={false} />
                <Tooltip formatter={(value) => [`$${value.toFixed(4)}`, 'ARPU']} />
                <Bar dataKey="arpu" radius={[6, 6, 0, 0]} animationDuration={800}>
                  {arpuChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}

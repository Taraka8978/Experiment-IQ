import React, { useState, useEffect } from 'react'
import { Layers, AlertCircle, Laptop, Tablet, Smartphone, Users2, Activity, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

export default function SegmentAnalysis({ experiment, token }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const fetchSegments = async () => {
    if (!experiment) return
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`/api/analytics/segments/${experiment.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const segmentsData = await res.json()

      if (!res.ok) throw new Error(segmentsData.detail || 'Failed to fetch segment data.')

      setData(segmentsData)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSegments()
  }, [experiment])

  if (!experiment) {
    return (
      <div className="text-center py-20 border border-dashed border-slate-800 bg-slate-950/15 rounded-2xl p-8 max-w-lg mx-auto text-slate-500 fade-in">
        <Layers className="w-12 h-12 mb-3 text-indigo-400 opacity-60 mx-auto animate-pulse" />
        <h3 className="text-sm font-bold text-slate-350">Segment Console Locked</h3>
        <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
          Select an active A/B test with a valid dataset to split stats across device types or cohorts.
        </p>
      </div>
    )
  }

  if (loading && !data) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-indigo-400 gap-2">
        <Activity className="w-8 h-8 animate-spin" />
        <span className="text-xs font-semibold">Generating cohort performance slices...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-start gap-2.5 p-4 bg-red-950/20 border border-red-500/10 text-red-400 rounded-xl text-sm max-w-lg mx-auto mt-10">
        <AlertCircle className="w-5 h-5 flex-shrink-0" />
        <div>
          <h4 className="font-bold">Segment Parsing Error</h4>
          <p className="text-xs mt-1">{error}</p>
        </div>
      </div>
    )
  }

  // Chart data creation
  const deviceChartData = data?.by_device.map(d => ({
    name: d.segment_name,
    'Control (A)': parseFloat(d.version_a_rate.toFixed(2)),
    'Variant (B)': parseFloat(d.version_b_rate.toFixed(2))
  })) || []

  const userChartData = data?.by_user_type.map(u => ({
    name: u.segment_name,
    'Control (A)': parseFloat(u.version_a_rate.toFixed(2)),
    'Variant (B)': parseFloat(u.version_b_rate.toFixed(2))
  })) || []

  return (
    <div className="space-y-8 fade-in text-left">
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight text-white">Segment Drilling</h2>
        <p className="text-slate-400 text-sm mt-1">Cross-cohort diagnostics. Evaluate significance across mobile/desktop channels and user cohorts.</p>
      </div>

      {data && (
        <div className="space-y-8">
          {/* Device Segment */}
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Table */}
            <div className="glass-panel p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
              <h3 className="text-lg font-bold text-slate-200 flex items-center gap-2">
                <Laptop className="w-5 h-5 text-indigo-400" />
                Device Type Performance
              </h3>
              
              <div className="overflow-x-auto rounded-xl border border-slate-850 bg-slate-950/25">
                <table className="min-w-full divide-y divide-slate-850 text-left text-xs">
                  <thead className="bg-slate-900/60 font-semibold text-slate-350">
                    <tr>
                      <th className="px-4 py-3">Device</th>
                      <th className="px-4 py-3">Control A Rate</th>
                      <th className="px-4 py-3">Variant B Rate</th>
                      <th className="px-4 py-3">Improvement</th>
                      <th className="px-4 py-3">Significant?</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850 text-slate-300">
                    {data.by_device.map((d, idx) => (
                      <tr key={idx} className="hover:bg-slate-900/20">
                        <td className="px-4 py-3 font-bold">{d.segment_name}</td>
                        <td className="px-4 py-3 font-mono">{d.version_a_rate.toFixed(2)}%</td>
                        <td className="px-4 py-3 font-mono">{d.version_b_rate.toFixed(2)}%</td>
                        <td className={`px-4 py-3 font-semibold ${d.improvement > 0 ? 'text-emerald-450' : 'text-rose-450'}`}>
                          {d.improvement > 0 ? '+' : ''}{d.improvement.toFixed(1)}%
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${
                            d.is_significant 
                              ? 'bg-emerald-950/30 text-emerald-450 border border-emerald-500/10' 
                              : 'bg-slate-900/50 text-slate-500'
                          }`}>
                            {d.is_significant ? 'YES' : 'NO'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Chart */}
            <div className="glass-panel p-6 rounded-2xl border border-slate-800 shadow-xl">
              <h3 className="text-base font-bold text-slate-200 mb-6">Device Conversion Rate Comparison (%)</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={deviceChartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }} barGap={6} barSize={20}>
                    <defs>
                      <linearGradient id="gradDevA" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#818CF8" />
                        <stop offset="100%" stopColor="#4F46E5" />
                      </linearGradient>
                      <linearGradient id="gradDevB" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#34D399" />
                        <stop offset="100%" stopColor="#059669" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="4 4" stroke="rgba(99,102,241,0.05)" vertical={false} />
                    <XAxis dataKey="name" stroke="#475569" fontSize={10} axisLine={false} tickLine={false} />
                    <YAxis stroke="#475569" fontSize={10} unit="%" axisLine={false} tickLine={false} />
                    <Tooltip formatter={(value) => [`${value}%`]} />
                    <Legend verticalAlign="top" height={36} iconType="circle" />
                    <Bar dataKey="Control (A)" fill="url(#gradDevA)" radius={[4, 4, 0, 0]} animationDuration={800} />
                    <Bar dataKey="Variant (B)" fill="url(#gradDevB)" radius={[4, 4, 0, 0]} animationDuration={800} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* User Type Cohort */}
          <div className="grid lg:grid-cols-2 gap-8 border-t border-slate-850 pt-8">
            {/* Table */}
            <div className="glass-panel p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
              <h3 className="text-lg font-bold text-slate-200 flex items-center gap-2">
                <Users2 className="w-5 h-5 text-purple-400" />
                User Segment (Cohort) Performance
              </h3>
              
              <div className="overflow-x-auto rounded-xl border border-slate-850 bg-slate-950/25">
                <table className="min-w-full divide-y divide-slate-850 text-left text-xs">
                  <thead className="bg-slate-900/60 font-semibold text-slate-350">
                    <tr>
                      <th className="px-4 py-3">Cohort</th>
                      <th className="px-4 py-3">Control A Rate</th>
                      <th className="px-4 py-3">Variant B Rate</th>
                      <th className="px-4 py-3">Improvement</th>
                      <th className="px-4 py-3">Significant?</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850 text-slate-300">
                    {data.by_user_type.map((u, idx) => (
                      <tr key={idx} className="hover:bg-slate-900/20">
                        <td className="px-4 py-3 font-bold">{u.segment_name}</td>
                        <td className="px-4 py-3 font-mono">{u.version_a_rate.toFixed(2)}%</td>
                        <td className="px-4 py-3 font-mono">{u.version_b_rate.toFixed(2)}%</td>
                        <td className={`px-4 py-3 font-semibold ${u.improvement > 0 ? 'text-emerald-450' : 'text-rose-450'}`}>
                          {u.improvement > 0 ? '+' : ''}{u.improvement.toFixed(1)}%
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${
                            u.is_significant 
                              ? 'bg-emerald-950/30 text-emerald-450 border border-emerald-500/10' 
                              : 'bg-slate-900/50 text-slate-500'
                          }`}>
                            {u.is_significant ? 'YES' : 'NO'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Chart */}
            <div className="glass-panel p-6 rounded-2xl border border-slate-800 shadow-xl">
              <h3 className="text-base font-bold text-slate-200 mb-6">User Type Conversion Rate Comparison (%)</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={userChartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }} barGap={6} barSize={20}>
                    <defs>
                      <linearGradient id="gradUserA" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#A78BFA" />
                        <stop offset="100%" stopColor="#7C3AED" />
                      </linearGradient>
                      <linearGradient id="gradUserB" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2DD4BF" />
                        <stop offset="100%" stopColor="#0D9488" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="4 4" stroke="rgba(99,102,241,0.05)" vertical={false} />
                    <XAxis dataKey="name" stroke="#475569" fontSize={10} axisLine={false} tickLine={false} />
                    <YAxis stroke="#475569" fontSize={10} unit="%" axisLine={false} tickLine={false} />
                    <Tooltip formatter={(value) => [`${value}%`]} />
                    <Legend verticalAlign="top" height={36} iconType="circle" />
                    <Bar dataKey="Control (A)" fill="url(#gradUserA)" radius={[4, 4, 0, 0]} animationDuration={800} />
                    <Bar dataKey="Variant (B)" fill="url(#gradUserB)" radius={[4, 4, 0, 0]} animationDuration={800} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

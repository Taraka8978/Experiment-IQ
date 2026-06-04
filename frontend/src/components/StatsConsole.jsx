import React, { useState, useEffect } from 'react'
import { Sparkles, CheckCircle2, AlertCircle, Info, Calculator, Binary, Percent, Landmark, HelpCircle, Activity } from 'lucide-react'

export default function StatsConsole({ experiment, token }) {
  const [stats, setStats] = useState(null)
  const [insights, setInsights] = useState(null)
  const [confidenceLevel, setConfidenceLevel] = useState(95.0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const fetchStats = async () => {
    if (!experiment) return
    setLoading(true)
    setError('')
    try {
      // Fetch significance
      const sigRes = await fetch(`/api/statistics/significance/${experiment.id}?confidence_level=${confidenceLevel}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const sigData = await sigRes.json()

      if (!sigRes.ok) throw new Error(sigData.detail || 'Failed to fetch statistical metrics.')
      
      // Fetch insights
      const insRes = await fetch(`/api/statistics/insights/${experiment.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const insData = await insRes.json()

      if (!insRes.ok) throw new Error(insData.detail || 'Failed to fetch rule-based recommendations.')

      setStats(sigData)
      setInsights(insData)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
  }, [experiment, confidenceLevel])

  if (!experiment) {
    return (
      <div className="text-center py-20 border border-dashed border-slate-800 bg-slate-950/15 rounded-2xl p-8 max-w-lg mx-auto text-slate-500 fade-in">
        <Calculator className="w-12 h-12 mb-3 text-indigo-400 opacity-60 mx-auto" />
        <h3 className="text-sm font-bold text-slate-350">Statistics Calculator Locked</h3>
        <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
          Please select an active experiment to unlock statistical z-test evaluation widgets.
        </p>
      </div>
    )
  }

  if (loading && !stats) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-indigo-400 gap-2">
        <Activity className="w-8 h-8 animate-spin" />
        <span className="text-xs font-semibold">Computing statistical p-values and distributions...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-start gap-2.5 p-4 bg-red-950/20 border border-red-500/10 text-red-400 rounded-xl text-sm max-w-lg mx-auto mt-10">
        <AlertCircle className="w-5 h-5 flex-shrink-0" />
        <div>
          <h4 className="font-bold">Execution Error</h4>
          <p className="text-xs mt-1">{error}</p>
        </div>
      </div>
    )
  }

  const isSignificant = stats?.is_significant

  return (
    <div className="space-y-8 fade-in text-left">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white">Statistical Engine</h2>
          <p className="text-slate-400 text-sm mt-1">Scientific hypothesis testing outputs, Z-Proportions, and recommendation models.</p>
        </div>

        {/* Confidence Interval Selector */}
        <div className="flex items-center gap-2.5 bg-slate-950/30 p-1 rounded-xl border border-slate-850">
          {[90.0, 95.0, 99.0].map((level) => (
            <button
              key={level}
              onClick={() => setConfidenceLevel(level)}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer transition-all ${
                confidenceLevel === level 
                  ? 'bg-indigo-600 text-white shadow' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {level}% Conf
            </button>
          ))}
        </div>
      </div>

      {stats && (
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Scientific Output metrics */}
          <div className="lg:col-span-2 space-y-6">
            {/* Hypothesis Box */}
            <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-3.5">
              <h3 className="text-sm font-bold text-slate-350 flex items-center gap-1.5">
                <Landmark className="w-4 h-4 text-indigo-400" />
                Statistical Hypotheses
              </h3>
              <div className="space-y-2.5 text-xs">
                <div className="p-3 bg-slate-950/35 border border-slate-850 rounded-xl">
                  <span className="font-bold text-indigo-400 block mb-0.5">Null Hypothesis (H₀)</span>
                  <p className="text-slate-400 font-mono leading-relaxed">{stats.null_hypothesis}</p>
                </div>
                <div className="p-3 bg-slate-950/35 border border-slate-850 rounded-xl">
                  <span className="font-bold text-purple-400 block mb-0.5">Alternative Hypothesis (H₁)</span>
                  <p className="text-slate-400 font-mono leading-relaxed">{stats.alternative_hypothesis}</p>
                </div>
              </div>
            </div>

            {/* Test coordinates summary */}
            <div className="grid sm:grid-cols-3 gap-5">
              <div className="glass-card p-5 rounded-2xl border border-slate-800">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">Z-Score</span>
                <span className="text-2xl font-black text-white mt-1.5 block font-mono">{stats.z_score.toFixed(4)}</span>
                <span className="text-[9px] text-slate-550 block mt-1">Standard normal deviance</span>
              </div>

              <div className="glass-card p-5 rounded-2xl border border-slate-800">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 block">P-Value</span>
                <span className={`text-2xl font-black mt-1.5 block font-mono ${isSignificant ? 'text-emerald-400' : 'text-slate-300'}`}>{stats.p_value.toFixed(6)}</span>
                <span className="text-[9px] text-slate-550 block mt-1">Alpha threshold: {stats.alpha.toFixed(2)}</span>
              </div>

              <div className="glass-card p-5 rounded-2xl border border-slate-800">
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400 block">Conf Intervals</span>
                <div className="text-xs font-semibold text-slate-300 mt-2 space-y-0.5">
                  <div className="flex justify-between"><span>A Interval:</span> <span className="font-mono text-[10px] text-slate-400">[{ (stats.conf_interval_a[0]*100).toFixed(1)}%, { (stats.conf_interval_a[1]*100).toFixed(1)}%]</span></div>
                  <div className="flex justify-between"><span>B Interval:</span> <span className="font-mono text-[10px] text-slate-400">[{ (stats.conf_interval_b[0]*100).toFixed(1)}%, { (stats.conf_interval_b[1]*100).toFixed(1)}%]</span></div>
                </div>
              </div>
            </div>

            {/* Significance Banner */}
            <div className={`p-5 rounded-2xl border flex items-start gap-4 ${
              isSignificant 
                ? 'bg-emerald-950/15 border-emerald-500/20 text-emerald-455' 
                : 'bg-amber-950/15 border-amber-500/20 text-amber-500'
            }`}>
              <div className="mt-0.5">
                <CheckCircle2 className="w-6 h-6 flex-shrink-0" />
              </div>
              <div>
                <h4 className="font-extrabold text-sm uppercase tracking-wider">{stats.status_text}</h4>
                <p className="text-xs mt-1 text-slate-400 leading-relaxed">
                  {isSignificant 
                    ? `The probability of obtaining these results by chance is less than ${stats.alpha * 100}%. We confidently reject the Null Hypothesis.`
                    : `The conversion difference has a probability of ${ (stats.p_value * 100).toFixed(1) }% of being due to noise. We fail to reject the Null Hypothesis.`
                  }
                </p>
              </div>
            </div>
          </div>

          {/* Decision recommendation details */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 shadow-xl flex flex-col justify-between">
            {insights && (
              <>
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-bold text-slate-200">Decision Intelligence</h3>
                    <p className="text-xs text-slate-500 mt-0.5">Automated recommendations and logical analysis.</p>
                  </div>

                  {/* Highlight recommendation box */}
                  <div className="bg-indigo-950/15 p-4 rounded-xl border border-indigo-500/15 text-indigo-400 space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-wider block">Recommendation</span>
                    <p className="text-sm font-extrabold text-white leading-snug">{insights.recommendation}</p>
                  </div>

                  {/* Actions checklist */}
                  <div className="space-y-4">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block border-b border-slate-850 pb-2">Rule-Based Findings</span>
                    <div className="space-y-3 max-h-56 overflow-y-auto">
                      {insights.insights.map((ins, idx) => (
                        <div key={idx} className="flex gap-2">
                          <div className="mt-0.5">
                            {ins.type === 'success' ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-450 flex-shrink-0" />
                            ) : ins.type === 'warning' ? (
                              <AlertCircle className="w-4 h-4 text-rose-450 flex-shrink-0" />
                            ) : (
                              <Info className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                            )}
                          </div>
                          <div>
                            <h5 className="text-xs font-bold text-slate-350">{ins.title}</h5>
                            <p className="text-[10px] text-slate-450 mt-0.5 leading-relaxed">{ins.message}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-850 pt-4 mt-6">
                  <span className="text-[9px] font-black text-slate-550 block">PROPOSED WORKFLOW ITEM</span>
                  <p className="text-slate-400 text-xs font-medium leading-relaxed mt-1">{insights.action_item}</p>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

import React from 'react'
import { Beaker, TrendingUp, BarChart3, ShieldCheck, Zap, ArrowRight, Layers, LayoutDashboard } from 'lucide-react'

export default function LandingPage({ onStart, onViewDemo }) {
  return (
    <div className="min-h-screen text-slate-100 selection:bg-indigo-500 selection:text-white transition-colors duration-300">
      {/* Decorative Blur Orbs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[100px] pointer-events-none"></div>
      
      {/* Header */}
      <nav className="relative z-10 max-w-7xl mx-auto px-6 py-6 flex items-center justify-between border-b border-slate-800/50 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-600/20">
            <Beaker className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            ExperimentIQ
          </span>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={onStart}
            className="text-sm font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            Log In
          </button>
          <button 
            onClick={onStart}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-sm font-medium rounded-lg border border-slate-700/50 transition-all cursor-pointer"
          >
            Sign Up
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative z-10 max-w-5xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-950/40 text-indigo-400 text-xs font-semibold rounded-full border border-indigo-500/30 mb-8 backdrop-blur-md shadow-inner">
          <Zap className="w-3.5 h-3.5" />
          <span>Next-Gen A/B Testing & Decision Intelligence</span>
        </div>
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white leading-tight mb-6">
          Transform Experiments into <br className="hidden md:inline" />
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Business Decisions
          </span>
        </h1>
        <p className="text-lg md:text-xl text-slate-400 max-w-3xl mx-auto mb-10 leading-relaxed">
          Analyze experiments, measure statistical significance with scientific rigor, and uncover actionable insights to drive growth and conversion uplift.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button 
            onClick={onStart}
            className="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl shadow-lg shadow-indigo-600/30 transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer"
          >
            Start Analysis
            <ArrowRight className="w-5 h-5" />
          </button>
          <button 
            onClick={onViewDemo}
            className="w-full sm:w-auto px-8 py-4 bg-slate-900/60 hover:bg-slate-800/80 text-slate-100 font-semibold rounded-xl border border-slate-700/50 backdrop-blur-md transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer"
          >
            <LayoutDashboard className="w-5 h-5 text-indigo-400" />
            View Demo Workspace
          </button>
        </div>
      </header>

      {/* Feature Grid */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Built for Serious Product Teams</h2>
          <p className="text-slate-400 max-w-xl mx-auto">Get out of spreadsheets. Automate statistical math and make decisions backed by science.</p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="glass-card p-8 rounded-2xl border border-slate-800/50 hover:border-indigo-500/20">
            <div className="w-12 h-12 bg-indigo-600/20 text-indigo-400 rounded-xl flex items-center justify-center mb-6">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-3">Instant Uplift Tracking</h3>
            <p className="text-slate-400 leading-relaxed text-sm">
              Calculate conversion rates, revenue impacts, and percentage improvements dynamically from your test datasets.
            </p>
          </div>

          {/* Card 2 */}
          <div className="glass-card p-8 rounded-2xl border border-slate-800/50 hover:border-indigo-500/20">
            <div className="w-12 h-12 bg-purple-600/20 text-purple-400 rounded-xl flex items-center justify-center mb-6">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-3">Scientific Significance</h3>
            <p className="text-slate-400 leading-relaxed text-sm">
              Run Two-Proportion Z-Tests and Welch's T-Tests automatically. Calculate exact p-values and confidence intervals.
            </p>
          </div>

          {/* Card 3 */}
          <div className="glass-card p-8 rounded-2xl border border-slate-800/50 hover:border-indigo-500/20">
            <div className="w-12 h-12 bg-pink-600/20 text-pink-400 rounded-xl flex items-center justify-center mb-6">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-3">Segment Slicing</h3>
            <p className="text-slate-400 leading-relaxed text-sm">
              Drill down into device types (Mobile, Desktop) or user types (New vs Returning) to verify if significance holds across key segments.
            </p>
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 py-16 border-t border-slate-800/50">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight mb-6">
              Turn Raw Experiments into Actions in Three Steps
            </h2>
            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-sm">1</div>
                <div>
                  <h4 className="font-bold text-slate-100">Upload Dataset</h4>
                  <p className="text-slate-400 text-sm mt-1">Drag and drop your experiment CSV or Excel file containing user ID, variant tag, conversions, and revenues.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-sm">2</div>
                <div>
                  <h4 className="font-bold text-slate-100">Compute Statistics</h4>
                  <p className="text-slate-400 text-sm mt-1">Our analytical engine calculates Z-scores, p-values, confidence bands, and revenue uplifts instantaneously.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-sm">3</div>
                <div>
                  <h4 className="font-bold text-slate-100">Deploy with Confidence</h4>
                  <p className="text-slate-400 text-sm mt-1">Read rule-based business insights and recommendations. Export report PDFs and CSV summaries for stakeholders.</p>
                </div>
              </div>
            </div>
          </div>
          {/* Mock UI Graphic */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 shadow-2xl relative overflow-hidden">
            <div className="flex items-center gap-1.5 mb-4 border-b border-slate-800 pb-3">
              <span className="w-3 h-3 rounded-full bg-red-500"></span>
              <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
              <span className="w-3 h-3 rounded-full bg-green-500"></span>
              <span className="text-xs text-slate-500 ml-2 font-mono">experiment_summary.ipynb</span>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-center bg-indigo-950/20 p-4 rounded-xl border border-indigo-500/20">
                <div>
                  <span className="text-xs text-slate-400">SIGNIFICANCE STATUS</span>
                  <div className="text-emerald-400 font-bold text-lg">Statistically Significant</div>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-400">P-VALUE</span>
                  <div className="font-mono text-white text-lg">0.0182</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-850">
                  <span className="text-xs text-slate-400">CONVERSION LIFT</span>
                  <div className="text-white font-bold text-2xl mt-1">+18.4%</div>
                </div>
                <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-850">
                  <span className="text-xs text-slate-400">CONFIDENCE LEVEL</span>
                  <div className="text-white font-bold text-2xl mt-1">95.0%</div>
                </div>
              </div>
              <div className="text-xs text-slate-500 bg-slate-950/30 p-3 rounded-lg border border-slate-900 font-mono">
                &gt; p_value = 0.0182 &lt; alpha (0.05). Reject H0.<br/>
                &gt; Recommendation: Deploy Version B.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 max-w-7xl mx-auto px-6 py-12 border-t border-slate-850 text-center text-xs text-slate-500">
        <p>© 2026 ExperimentIQ – Decision Intelligence & Analytics Platform. All rights reserved.</p>
        <p className="mt-2 text-slate-600">Built using React, Tailwind CSS, FastAPI, Pandas, and SciPy.</p>
      </footer>
    </div>
  )
}

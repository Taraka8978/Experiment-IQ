import React, { useState, useEffect } from 'react'
import { FileDown, FileSpreadsheet, AlertCircle, FileText, CheckCircle2, ChevronRight, Activity, ClipboardList } from 'lucide-react'

export default function ReportCenter({ experiment, token }) {
  const [insights, setInsights] = useState(null)
  const [loading, setLoading] = useState(false)
  const [downloadingPdf, setDownloadingPdf] = useState(false)
  const [downloadingCsv, setDownloadingCsv] = useState(false)
  const [error, setError] = useState('')

  const fetchInsights = async () => {
    if (!experiment) return
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`/api/statistics/insights/${experiment.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Failed to fetch insights.')
      setInsights(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchInsights()
  }, [experiment])

  const handleDownload = async (format) => {
    if (!experiment) return
    if (format === 'pdf') setDownloadingPdf(true)
    else setDownloadingCsv(true)
    
    setError('')

    try {
      const response = await fetch(`/api/reports/${format}/${experiment.id}`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error(`Failed to generate ${format.toUpperCase()} report.`)
      }

      // Convert to blob and download
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `ExperimentIQ_${experiment.name.replace(/ /g, '_')}_Report.${format}`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
    } catch (err) {
      setError(err.message)
    } finally {
      if (format === 'pdf') setDownloadingPdf(false)
      else setDownloadingCsv(false)
    }
  }

  if (!experiment) {
    return (
      <div className="text-center py-20 border border-dashed border-slate-800 bg-slate-950/15 rounded-2xl p-8 max-w-lg mx-auto text-slate-500 fade-in">
        <FileDown className="w-12 h-12 mb-3 text-indigo-400 opacity-60 mx-auto" />
        <h3 className="text-sm font-bold text-slate-350">Reports Center Locked</h3>
        <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
          Select an active experiment to download CSV logs and stylized PDF business reports.
        </p>
      </div>
    )
  }

  if (loading && !insights) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-indigo-400 gap-2">
        <Activity className="w-8 h-8 animate-spin" />
        <span className="text-xs font-semibold">Compiling statistical summaries and recommendations...</span>
      </div>
    )
  }

  return (
    <div className="space-y-8 fade-in text-left">
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight text-white">Reports Center</h2>
        <p className="text-slate-400 text-sm mt-1">Compile executive reviews. Export high-fidelity decision reports in PDF or CSV sheets.</p>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 p-4 bg-red-950/20 border border-red-500/10 text-red-400 rounded-xl text-sm max-w-xl">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Export options */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 shadow-xl flex flex-col justify-between h-96">
          <div>
            <h3 className="text-lg font-bold text-slate-200 mb-4">Export Report Document</h3>
            <p className="text-xs text-slate-550 mb-6 leading-relaxed">
              Export the results of this experiment. The PDF format contains stylized charts, significance tests, and rule-based insights, suitable for presentation. The CSV format contains numerical data for import to other sheets.
            </p>
            
            <div className="space-y-4">
              <button
                onClick={() => handleDownload('pdf')}
                disabled={downloadingPdf || downloadingCsv}
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-70 text-white text-xs font-bold rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                {downloadingPdf ? (
                  <>
                    <Activity className="w-4 h-4 animate-spin" />
                    <span>Compiling PDF document...</span>
                  </>
                ) : (
                  <>
                    <FileText className="w-4 h-4" />
                    <span>Download PDF Decision Report</span>
                  </>
                )}
              </button>

              <button
                onClick={() => handleDownload('csv')}
                disabled={downloadingPdf || downloadingCsv}
                className="w-full py-4 bg-slate-900/60 hover:bg-slate-800 text-slate-200 hover:text-white disabled:opacity-70 text-xs font-bold rounded-xl border border-slate-800 hover:border-slate-750 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {downloadingCsv ? (
                  <>
                    <Activity className="w-4 h-4 animate-spin" />
                    <span>Formatting CSV values...</span>
                  </>
                ) : (
                  <>
                    <FileSpreadsheet className="w-4 h-4 text-emerald-450" />
                    <span>Download CSV Aggregates</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="text-[10px] text-slate-550 italic leading-relaxed border-t border-slate-850 pt-4">
            Note: Calculated at 95% standard confidence level based on Z-Proportion algorithms.
          </div>
        </div>

        {/* Executive summary preview */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-slate-800 shadow-xl min-h-[24rem]">
          <div className="border-b border-slate-850 pb-3 mb-6">
            <h3 className="text-lg font-bold text-slate-200">Executive Preview</h3>
            <p className="text-xs text-slate-500 mt-0.5">Quick overview of compiled report findings.</p>
          </div>

          {insights ? (
            <div className="space-y-6">
              {/* Rec block */}
              <div className="bg-slate-950/30 p-4 rounded-xl border border-slate-850 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-slate-400">DECISION OUTCOME</h4>
                  <p className="text-sm font-extrabold text-white mt-1">{insights.recommendation}</p>
                  <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">{insights.action_item}</p>
                </div>
              </div>

              {/* Key bullets */}
              <div className="space-y-3.5">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Key Observations</h4>
                <div className="space-y-2.5 max-h-48 overflow-y-auto">
                  {insights.insights.map((ins, index) => (
                    <div key={index} className="flex gap-2">
                      <span className="text-indigo-400 flex-shrink-0">•</span>
                      <p className="text-xs text-slate-350 leading-relaxed">
                        <span className="font-bold text-slate-200">{ins.title}:</span> {ins.message}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-slate-500">
              <ClipboardList className="w-10 h-10 mb-2 opacity-50" />
              <p className="text-xs">No analytics insights loaded</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

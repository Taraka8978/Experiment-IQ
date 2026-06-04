import React, { useState } from 'react'
import { Plus, Archive, Trash2, Calendar, FileSpreadsheet, Play, CheckCircle2, ChevronRight, PenTool, ClipboardList, Loader2, RefreshCw } from 'lucide-react'

export default function ExperimentManager({ 
  experiments = [], 
  currentExperiment, 
  onSelectExperiment,
  onCreateExperiment,
  onUpdateExperiment,
  onDeleteExperiment,
  token,
  onUploadClicked
}) {
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [editingExp, setEditingExp] = useState(null)
  
  // Form State
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState('Draft')
  const [versionA, setVersionA] = useState('Control')
  const [versionB, setVersionB] = useState('Variant')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  
  const [loading, setLoading] = useState(false)

  const resetForm = () => {
    setName('')
    setDescription('')
    setStatus('Draft')
    setVersionA('Control')
    setVersionB('Variant')
    setStartDate('')
    setEndDate('')
    setEditingExp(null)
  }

  const handleOpenEdit = (exp) => {
    setEditingExp(exp)
    setName(exp.name)
    setDescription(exp.description || '')
    setStatus(exp.status)
    setVersionA(exp.version_a)
    setVersionB(exp.version_b)
    
    // Format dates for input fields (YYYY-MM-DD)
    setStartDate(exp.start_date ? exp.start_date.substring(0, 10) : '')
    setEndDate(exp.end_date ? exp.end_date.substring(0, 10) : '')
    
    setShowCreateModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    const payload = {
      name,
      description,
      status,
      version_a: versionA,
      version_b: versionB,
      start_date: startDate ? new Date(startDate).toISOString() : null,
      end_date: endDate ? new Date(endDate).toISOString() : null,
    }

    try {
      if (editingExp) {
        // PUT request
        const res = await fetch(`/api/experiments/${editingExp.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        })
        
        const text = await res.text()
        let data = {}
        try {
          if (text) data = JSON.parse(text)
        } catch (e) {
          if (!res.ok) {
            throw new Error(`Server returned status ${res.status}: ${text || 'Empty response'}`)
          }
        }

        if (!res.ok) {
          throw new Error(data.detail || 'Failed to update experiment')
        }
        
        onUpdateExperiment(data)
      } else {
        // POST request
        const res = await fetch('/api/experiments', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        })
        
        const text = await res.text()
        let data = {}
        try {
          if (text) data = JSON.parse(text)
        } catch (e) {
          if (!res.ok) {
            throw new Error(`Server returned status ${res.status}: ${text || 'Empty response'}`)
          }
        }

        if (!res.ok) {
          let errMsg = 'Failed to create experiment'
          if (data.detail) {
            if (typeof data.detail === 'string') errMsg = data.detail
            else if (Array.isArray(data.detail)) {
              errMsg = data.detail.map(err => `${err.loc.join('.')}: ${err.msg}`).join('\n')
            }
          }
          throw new Error(errMsg)
        }
        
        onCreateExperiment(data)
      }
      setShowCreateModal(false)
      resetForm()
    } catch (err) {
      alert(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id, e) => {
    e.stopPropagation()
    if (!confirm('Are you sure you want to delete this experiment and all associated datasets?')) return
    
    try {
      const res = await fetch(`/api/experiments/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      if (!res.ok) throw new Error('Failed to delete')
      onDeleteExperiment(id)
    } catch (err) {
      alert(err.message)
    }
  }

  const handleArchive = async (exp, e) => {
    e.stopPropagation()
    try {
      const res = await fetch(`/api/experiments/${exp.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: 'Archived' })
      })
      if (!res.ok) throw new Error('Failed to archive')
      const data = await res.json()
      onUpdateExperiment(data)
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <div className="space-y-8 fade-in text-left">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white">Experiments Manager</h2>
          <p className="text-slate-400 text-sm mt-1">Create, edit, and select experiments to process test statistics.</p>
        </div>
        
        <button
          onClick={() => { resetForm(); setShowCreateModal(true); }}
          className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-xl shadow-lg shadow-indigo-600/20 transition-all flex items-center gap-2 cursor-pointer hover:-translate-y-0.5"
        >
          <Plus className="w-4 h-4" />
          Create Experiment
        </button>
      </div>

      {/* Grid of Experiments */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {experiments.map((exp) => {
          const isActive = currentExperiment?.id === exp.id
          return (
            <div 
              key={exp.id}
              onClick={() => onSelectExperiment(exp)}
              className={`glass-card p-6 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between h-64 ${
                isActive 
                  ? 'border-indigo-500 bg-indigo-950/10 shadow-indigo-950/20 ring-1 ring-indigo-500/20' 
                  : 'border-slate-800'
              }`}
            >
              <div>
                <div className="flex items-start justify-between mb-3.5">
                  <span className={`text-[9px] font-black uppercase px-2.5 py-0.5 rounded-full border tracking-wide ${
                    exp.status === 'Completed'
                      ? 'bg-emerald-950/40 text-emerald-450 border-emerald-500/20'
                      : exp.status === 'Running'
                      ? 'bg-indigo-950/40 text-indigo-400 border-indigo-500/20'
                      : exp.status === 'Archived'
                      ? 'bg-amber-950/40 text-amber-400 border-amber-500/20'
                      : 'bg-slate-900/50 text-slate-400 border-slate-800'
                  }`}>
                    {exp.status}
                  </span>
                  
                  {/* Actions Row */}
                  <div className="flex items-center gap-1">
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleOpenEdit(exp); }}
                      className="p-1.5 hover:bg-slate-800/80 rounded-lg text-slate-400 hover:text-white cursor-pointer"
                      title="Edit metadata"
                    >
                      <PenTool className="w-3.5 h-3.5" />
                    </button>
                    {exp.status !== 'Archived' && (
                      <button 
                        onClick={(e) => handleArchive(exp, e)}
                        className="p-1.5 hover:bg-slate-800/80 rounded-lg text-slate-400 hover:text-amber-400 cursor-pointer"
                        title="Archive experiment"
                      >
                        <Archive className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button 
                      onClick={(e) => handleDelete(exp.id, e)}
                      className="p-1.5 hover:bg-slate-800/80 rounded-lg text-slate-400 hover:text-rose-400 cursor-pointer"
                      title="Delete permanently"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="text-base font-bold text-slate-200 line-clamp-1 mb-1">{exp.name}</h3>
                <p className="text-xs text-slate-500 line-clamp-3 mb-4 leading-relaxed">{exp.description || 'No description provided.'}</p>
              </div>

              <div>
                {/* Meta details footer */}
                <div className="flex items-center justify-between border-t border-slate-800/50 pt-4 text-[10px] text-slate-450 font-medium">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    <span>{exp.start_date ? exp.start_date.substring(0,10) : 'TBD'}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {exp.has_dataset ? (
                      <div className="flex items-center gap-1 text-emerald-450 bg-emerald-950/20 px-2 py-0.5 rounded border border-emerald-500/10">
                        <FileSpreadsheet className="w-3.5 h-3.5" />
                        <span>Data Loaded</span>
                      </div>
                    ) : (
                      <button 
                        onClick={(e) => { e.stopPropagation(); onUploadClicked(exp); }}
                        className="flex items-center gap-1 text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer"
                      >
                        <ClipboardList className="w-3.5 h-3.5" />
                        <span>Load Data</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Modal for Create/Edit */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 fade-in">
          <div className="w-full max-w-xl bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl relative">
            <h3 className="text-xl font-bold text-white mb-6">
              {editingExp ? 'Edit Experiment Settings' : 'Create A/B Experiment'}
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Experiment Name</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Hero Redesign Checkout Test"
                  required
                  className="w-full px-4 py-3 bg-slate-950/40 border border-slate-800 focus:border-indigo-500 rounded-xl text-slate-200 outline-none text-sm"
                />
              </div>

              <div>
                <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Description</label>
                <textarea 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the hypothesis, goals, and metrics..."
                  rows="3"
                  className="w-full px-4 py-3 bg-slate-950/40 border border-slate-800 focus:border-indigo-500 rounded-xl text-slate-200 outline-none text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Version A (Control)</label>
                  <input 
                    type="text" 
                    value={versionA} 
                    onChange={(e) => setVersionA(e.target.value)}
                    required
                    className="w-full px-4 py-3 bg-slate-950/40 border border-slate-800 focus:border-indigo-500 rounded-xl text-slate-200 outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Version B (Variant)</label>
                  <input 
                    type="text" 
                    value={versionB} 
                    onChange={(e) => setVersionB(e.target.value)}
                    required
                    className="w-full px-4 py-3 bg-slate-950/40 border border-slate-800 focus:border-indigo-500 rounded-xl text-slate-200 outline-none text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Status</label>
                  <select 
                    value={status} 
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl text-slate-200 outline-none text-sm cursor-pointer"
                  >
                    <option value="Draft">Draft</option>
                    <option value="Running">Running</option>
                    <option value="Completed">Completed</option>
                    <option value="Archived">Archived</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Start Date</label>
                  <input 
                    type="date" 
                    value={startDate} 
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-950/40 border border-slate-800 focus:border-indigo-500 rounded-xl text-slate-200 outline-none text-sm cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">End Date</label>
                  <input 
                    type="date" 
                    value={endDate} 
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-950/40 border border-slate-800 focus:border-indigo-500 rounded-xl text-slate-200 outline-none text-sm cursor-pointer"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button 
                  type="button" 
                  onClick={() => setShowCreateModal(false)}
                  className="px-5 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-semibold rounded-xl transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={loading}
                  className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-75 text-white text-sm font-semibold rounded-xl shadow-lg transition-all cursor-pointer flex items-center gap-1.5"
                >
                  {loading && <Loader2 className="w-4.5 h-4.5 animate-spin" />}
                  {editingExp ? 'Save Settings' : 'Create Experiment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

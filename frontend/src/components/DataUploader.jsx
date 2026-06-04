import React, { useState } from 'react'
import { Upload, FileSpreadsheet, CheckCircle2, AlertCircle, Loader2, ArrowRight, Table, Settings, RefreshCw, X } from 'lucide-react'

export default function DataUploader({ experiment, token, onUploadSuccess }) {
  const [file, setFile] = useState(null)
  const [loadingPreview, setLoadingPreview] = useState(false)
  const [loadingUpload, setLoadingUpload] = useState(false)
  const [previewData, setPreviewData] = useState(null)
  const [error, setError] = useState('')
  
  // Mapping configuration state (target field -> raw CSV column name)
  const [columnMapping, setColumnMapping] = useState({
    user_id: '',
    version: '',
    converted: '',
    revenue: '',
    device_type: '',
    user_segment: ''
  })

  const handleFileChange = async (e) => {
    const selectedFile = e.target.files[0]
    if (!selectedFile) return
    
    setFile(selectedFile)
    setError('')
    setPreviewData(null)
    setLoadingPreview(true)

    // Initial stateless file preview (runs auto-detection)
    const formData = new FormData()
    formData.append('file', selectedFile)

    try {
      const res = await fetch('/api/data/preview', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.detail || 'Failed to read dataset. Ensure it is a valid CSV or Excel file.')
      }

      setPreviewData(data)
      
      // Initialize mappings from backend auto-detection
      if (data.detected_mapping) {
        setColumnMapping({
          user_id: data.detected_mapping.user_id || '',
          version: data.detected_mapping.version || '',
          converted: data.detected_mapping.converted || '',
          revenue: data.detected_mapping.revenue || '',
          device_type: data.detected_mapping.device_type || '',
          user_segment: data.detected_mapping.user_segment || ''
        })
      }
    } catch (err) {
      setError(err.message || 'Error parsing preview.')
      setFile(null)
    } finally {
      setLoadingPreview(false)
    }
  }

  // Updates mapping and requests a new preview with the new configuration
  const handleMappingChange = async (targetField, rawColValue) => {
    if (!file) return
    
    const updatedMapping = {
      ...columnMapping,
      [targetField]: rawColValue
    }
    
    setColumnMapping(updatedMapping)
    setLoadingPreview(true)
    setError('')

    const formData = new FormData()
    formData.append('file', file)
    formData.append('mapping', JSON.stringify(updatedMapping))

    try {
      const res = await fetch('/api/data/preview', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.detail || 'Failed to update mapping preview.')
      }

      setPreviewData(data)
    } catch (err) {
      setError(err.message || 'Error updating preview mapping.')
    } finally {
      setLoadingPreview(false)
    }
  }

  const handleResetFile = () => {
    setFile(null)
    setPreviewData(null)
    setError('')
    setColumnMapping({
      user_id: '',
      version: '',
      converted: '',
      revenue: '',
      device_type: '',
      user_segment: ''
    })
  }

  const handleCommitUpload = async () => {
    if (!file || !experiment) return
    setLoadingUpload(true)
    setError('')

    const formData = new FormData()
    formData.append('file', file)
    formData.append('mapping', JSON.stringify(columnMapping))

    try {
      const res = await fetch(`/api/data/upload/${experiment.id}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.detail || 'Failed to commit dataset to database.')
      }

      alert('Dataset successfully stored and processed in database!')
      onUploadSuccess(data)
    } catch (err) {
      setError(err.message || 'Error processing database upload.')
    } finally {
      setLoadingUpload(false)
    }
  }

  // Check if required columns are mapped
  const missingRequiredFields = []
  if (!columnMapping.user_id) missingRequiredFields.push('User ID')
  if (!columnMapping.version) missingRequiredFields.push('Variant / Group')
  if (!columnMapping.converted) missingRequiredFields.push('Conversion')

  const isUploadDisabled = loadingUpload || loadingPreview || missingRequiredFields.length > 0

  return (
    <div className="space-y-8 fade-in text-left">
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight text-white animate-pulse-slow">Data Load Center</h2>
        <p className="text-slate-400 text-sm mt-1">Upload CSV or Excel dataset to evaluate A/B performance for <b>{experiment?.name}</b>.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Control Panel */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col justify-between min-h-[30rem] shadow-xl relative overflow-hidden">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-200 flex items-center gap-2">
                <Settings className="w-5 h-5 text-indigo-400" />
                Data Ingestion settings
              </h3>
              {file && (
                <button 
                  onClick={handleResetFile}
                  className="p-1 hover:bg-slate-800/80 text-slate-400 hover:text-white rounded-full transition-colors cursor-pointer"
                  title="Clear file"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              )}
            </div>

            {/* Step 1: Upload File */}
            {!file ? (
              <div className="space-y-4">
                <p className="text-xs text-slate-400 leading-relaxed">
                  Upload an A/B test spreadsheet. ExperimentIQ automatically parses headers, cleans variant formats, and matches metrics.
                </p>
                <label className="border-2 border-dashed border-slate-800 hover:border-indigo-500/40 bg-slate-950/20 hover:bg-slate-950/30 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all text-center group h-52">
                  <Upload className="w-10 h-10 text-indigo-400 mb-3 opacity-80 group-hover:scale-105 transition-transform" />
                  <span className="text-xs font-semibold text-slate-350 block">Click to select file</span>
                  <span className="text-[10px] text-slate-550 mt-1 block">CSV or XLSX up to 50MB</span>
                  <input 
                    type="file" 
                    accept=".csv, .xlsx, .xls"
                    onChange={handleFileChange}
                    className="hidden" 
                  />
                </label>
              </div>
            ) : (
              // Step 2: Configure Column Mapping
              <div className="space-y-4 fade-in">
                <div className="p-3.5 bg-slate-950/30 border border-slate-850 rounded-xl">
                  <span className="text-[10px] text-slate-500 block uppercase font-bold">Selected File</span>
                  <span className="text-xs font-semibold text-slate-250 block truncate mt-0.5">{file.name}</span>
                  <span className="text-[10px] text-slate-450 mt-1 block">{(file.size / 1024).toFixed(1)} KB</span>
                </div>

                <div className="space-y-3">
                  <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider block">Align Columns</span>
                  
                  {/* User ID Dropdown */}
                  <div>
                    <label className="text-[10px] font-medium text-slate-400 block mb-1">User ID Column <span className="text-red-500">*</span></label>
                    <select
                      value={columnMapping.user_id}
                      onChange={(e) => handleMappingChange('user_id', e.target.value)}
                      className="w-full bg-slate-950/50 border border-slate-800 text-slate-300 text-xs px-2.5 py-2 rounded-lg focus:outline-none focus:border-indigo-500"
                    >
                      <option value="">-- Select Column --</option>
                      {previewData?.columns.map(col => (
                        <option key={col} value={col}>{col}</option>
                      ))}
                    </select>
                  </div>

                  {/* Variant/Group Dropdown */}
                  <div>
                    <label className="text-[10px] font-medium text-slate-400 block mb-1">Variant / Group Column <span className="text-red-500">*</span></label>
                    <select
                      value={columnMapping.version}
                      onChange={(e) => handleMappingChange('version', e.target.value)}
                      className="w-full bg-slate-950/50 border border-slate-800 text-slate-300 text-xs px-2.5 py-2 rounded-lg focus:outline-none focus:border-indigo-500"
                    >
                      <option value="">-- Select Column --</option>
                      {previewData?.columns.map(col => (
                        <option key={col} value={col}>{col}</option>
                      ))}
                    </select>
                  </div>

                  {/* Conversion Dropdown */}
                  <div>
                    <label className="text-[10px] font-medium text-slate-400 block mb-1">Conversion (Binary) Column <span className="text-red-500">*</span></label>
                    <select
                      value={columnMapping.converted}
                      onChange={(e) => handleMappingChange('converted', e.target.value)}
                      className="w-full bg-slate-950/50 border border-slate-800 text-slate-300 text-xs px-2.5 py-2 rounded-lg focus:outline-none focus:border-indigo-500"
                    >
                      <option value="">-- Select Column --</option>
                      {previewData?.columns.map(col => (
                        <option key={col} value={col}>{col}</option>
                      ))}
                    </select>
                  </div>

                  {/* Revenue Dropdown */}
                  <div>
                    <label className="text-[10px] font-medium text-slate-400 block mb-1">Continuous / Revenue Column (Optional)</label>
                    <select
                      value={columnMapping.revenue}
                      onChange={(e) => handleMappingChange('revenue', e.target.value)}
                      className="w-full bg-slate-950/50 border border-slate-800 text-slate-300 text-xs px-2.5 py-2 rounded-lg focus:outline-none focus:border-indigo-500"
                    >
                      <option value="">-- Not Configured --</option>
                      {previewData?.columns.map(col => (
                        <option key={col} value={col}>{col}</option>
                      ))}
                    </select>
                  </div>

                  {/* Device Dropdown */}
                  <div>
                    <label className="text-[10px] font-medium text-slate-400 block mb-1">Device Type Column (Optional)</label>
                    <select
                      value={columnMapping.device_type}
                      onChange={(e) => handleMappingChange('device_type', e.target.value)}
                      className="w-full bg-slate-950/50 border border-slate-800 text-slate-300 text-xs px-2.5 py-2 rounded-lg focus:outline-none focus:border-indigo-500"
                    >
                      <option value="">-- Not Configured --</option>
                      {previewData?.columns.map(col => (
                        <option key={col} value={col}>{col}</option>
                      ))}
                    </select>
                  </div>

                  {/* Segment Dropdown */}
                  <div>
                    <label className="text-[10px] font-medium text-slate-400 block mb-1">User Segment Column (Optional)</label>
                    <select
                      value={columnMapping.user_segment}
                      onChange={(e) => handleMappingChange('user_segment', e.target.value)}
                      className="w-full bg-slate-950/50 border border-slate-800 text-slate-300 text-xs px-2.5 py-2 rounded-lg focus:outline-none focus:border-indigo-500"
                    >
                      <option value="">-- Not Configured --</option>
                      {previewData?.columns.map(col => (
                        <option key={col} value={col}>{col}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Actions and Loading States */}
          <div className="mt-6 pt-4 border-t border-slate-850">
            {loadingPreview && (
              <div className="flex items-center justify-center gap-2 text-indigo-400 py-3 text-xs font-semibold">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Evaluating mappings...</span>
              </div>
            )}

            {error && (
              <div className="flex items-start gap-2.5 p-3.5 bg-red-950/20 border border-red-500/10 text-red-400 rounded-xl text-xs">
                <AlertCircle className="w-4.5 h-4.5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {file && missingRequiredFields.length > 0 && (
              <div className="flex items-start gap-2 p-3 bg-amber-950/20 border border-amber-500/15 text-amber-400 rounded-xl text-xs mb-3">
                <AlertCircle className="w-4.5 h-4.5 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Missing Mappings:</span>
                  <span className="block text-[11px] text-amber-500/90 mt-0.5">{missingRequiredFields.join(', ')}</span>
                </div>
              </div>
            )}

            {file && (
              <button
                onClick={handleCommitUpload}
                disabled={isUploadDisabled}
                className="w-full py-3.5 bg-indigo-650 hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold rounded-xl shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {loadingUpload ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Ingesting Data Records...</span>
                  </>
                ) : (
                  <>
                    <span>Confirm & Commit Dataset</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Right Preview Panel */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-slate-800 shadow-xl flex flex-col justify-between min-h-[30rem]">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-slate-850 pb-3">
              <h3 className="text-lg font-bold text-slate-200 flex items-center gap-2">
                <Table className="w-5 h-5 text-indigo-400" />
                Raw Data Spreadsheet View
              </h3>
              {previewData && (
                <span className="text-[10px] bg-indigo-950/50 text-indigo-400 border border-indigo-500/20 font-bold px-2 py-0.5 rounded">
                  {previewData.total_rows.toLocaleString()} Rows Detected
                </span>
              )}
            </div>

            {previewData ? (
              <div className="overflow-x-auto rounded-xl border border-slate-850 bg-slate-950/25 max-h-[22rem]">
                <table className="min-w-full divide-y divide-slate-850 text-left text-xs">
                  <thead className="bg-slate-900/60 font-semibold text-slate-350 sticky top-0 backdrop-blur z-10">
                    <tr>
                      {previewData.columns.map((col) => {
                        // Find matching target fields for badges
                        const targetField = Object.keys(columnMapping).find(key => columnMapping[key] === col)
                        return (
                          <th key={col} className="px-4 py-3 text-[10px] uppercase tracking-wider whitespace-nowrap">
                            <span className="block text-slate-300">{col}</span>
                            {targetField ? (
                              <span className={`inline-block mt-1 text-[8px] px-1.5 py-0.5 rounded font-extrabold uppercase ${
                                ['user_id', 'version', 'converted'].includes(targetField)
                                  ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-500/20'
                                  : 'bg-indigo-950/80 text-indigo-400 border border-indigo-500/20'
                              }`}>
                                {targetField === 'user_id' ? 'User ID' :
                                 targetField === 'version' ? 'Variant' :
                                 targetField === 'converted' ? 'Conversion' :
                                 targetField === 'revenue' ? 'Revenue' :
                                 targetField === 'device_type' ? 'Device' :
                                 targetField === 'user_segment' ? 'Segment' : targetField}
                              </span>
                            ) : (
                              <span className="inline-block mt-1 text-[8px] text-slate-600 font-medium lowercase">Unmapped</span>
                            )}
                          </th>
                        )
                      })}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850 text-slate-300 font-mono text-[11px]">
                    {previewData.preview.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-900/20">
                        {previewData.columns.map((col) => {
                          const val = row[col]
                          return (
                            <td key={col} className="px-4 py-2.5 whitespace-nowrap">
                              {typeof val === 'boolean' 
                                ? (val ? 'TRUE' : 'FALSE') 
                                : val !== null && val !== undefined 
                                ? String(val) 
                                : '-'}
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="h-72 flex flex-col items-center justify-center border border-dashed border-slate-850 rounded-xl bg-slate-950/15 text-slate-500 text-center p-6">
                <FileSpreadsheet className="w-12 h-12 mb-3 opacity-40 text-indigo-400 animate-pulse-slow" />
                <p className="text-xs font-semibold">Select and parse a spreadsheet file to preview rows here</p>
                <p className="text-[10px] text-slate-600 mt-1 max-w-sm leading-relaxed">
                  Upload any A/B CSV or Excel sheet. Align target headers in the left settings pane, and monitor changes dynamically in this table layout.
                </p>
              </div>
            )}
          </div>

          {previewData && (
            <div className="mt-6 border-t border-slate-850 pt-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Dynamic Metric Projection (Full Dataset)</span>
                {missingRequiredFields.length > 0 && (
                  <span className="text-[9px] text-amber-500 font-semibold">Pending required field mappings</span>
                )}
              </div>
              <div className="flex items-center gap-6 text-xs font-medium text-slate-450 bg-slate-950/20 p-3.5 rounded-xl border border-slate-900">
                <div>
                  <span className="text-[10px] text-slate-550 block">TOTAL CONVERSIONS</span>
                  <span className="text-slate-200 font-bold">
                    {columnMapping.converted ? previewData.metrics_summary.total_conversions.toLocaleString() : '-'}
                  </span>
                </div>
                <div className="border-l border-slate-800 h-6"></div>
                <div>
                  <span className="text-[10px] text-slate-550 block">OVERALL CONVERSION RATE</span>
                  <span className="text-slate-200 font-bold">
                    {columnMapping.converted ? `${previewData.metrics_summary.overall_conversion_rate.toFixed(2)}%` : '-'}
                  </span>
                </div>
                <div className="border-l border-slate-800 h-6"></div>
                <div>
                  <span className="text-[10px] text-slate-550 block">REVENUE PROJECTION</span>
                  <span className="text-slate-200 font-bold">
                    {columnMapping.revenue 
                      ? `$${previewData.metrics_summary.total_revenue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}` 
                      : '-'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

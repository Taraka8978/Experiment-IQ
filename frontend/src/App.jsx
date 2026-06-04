import React, { useState, useEffect } from 'react'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import LandingPage from './components/LandingPage'
import AuthForms from './components/AuthForms'
import DashboardOverview from './components/DashboardOverview'
import ExperimentManager from './components/ExperimentManager'
import DataUploader from './components/DataUploader'
import AnalyticsDashboard from './components/AnalyticsDashboard'
import StatsConsole from './components/StatsConsole'
import SegmentAnalysis from './components/SegmentAnalysis'
import ReportCenter from './components/ReportCenter'
import { Beaker, Eye, Sun, Moon, Sparkles, Activity, FileSpreadsheet, Key, LogOut } from 'lucide-react'

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || null)
  const [user, setUser] = useState(null)
  
  // Navigation tabs: landing, auth, overview, experiments, analytics, statistics, segments, reports, settings
  const [currentTab, setCurrentTab] = useState(token ? 'overview' : 'landing')
  
  // Theme state
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark')
  
  // Experiments states
  const [experiments, setExperiments] = useState([])
  const [currentExperiment, setCurrentExperiment] = useState(null)
  const [summaryData, setSummaryData] = useState(null)
  const [trendData, setTrendData] = useState([])
  
  const [loadingWorkspace, setLoadingWorkspace] = useState(false)

  // Toggle Theme
  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark'
    setTheme(nextTheme)
    localStorage.setItem('theme', nextTheme)
  }

  // Update DOM classes for theme
  useEffect(() => {
    const body = document.body
    if (theme === 'light') {
      body.classList.add('light-theme')
      body.classList.remove('dark-theme')
    } else {
      body.classList.remove('light-theme')
      body.classList.add('dark-theme')
    }
  }, [theme])

  // Verify token on mount and fetch user profile
  useEffect(() => {
    if (token) {
      fetchUserProfile()
    } else {
      setUser(null)
      setExperiments([])
      setCurrentExperiment(null)
    }
  }, [token])

  // Fetch experiments whenever user logs in or updates experiments
  useEffect(() => {
    if (user) {
      fetchExperiments()
    }
  }, [user])

  // Sync analytics data whenever the selected experiment changes
  useEffect(() => {
    if (currentExperiment && currentExperiment.has_dataset) {
      fetchExperimentAnalytics()
    } else {
      setSummaryData(null)
      setTrendData([])
    }
  }, [currentExperiment])

  const fetchUserProfile = async () => {
    try {
      const res = await fetch('/api/auth/profile', {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (!res.ok) {
        // Token expired
        handleLogout()
        return
      }
      const data = await res.json()
      setUser(data)
    } catch (err) {
      handleLogout()
    }
  }

  const fetchExperiments = async () => {
    try {
      const res = await fetch('/api/experiments', {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setExperiments(data)
        // Auto select first experiment if available and none selected yet
        if (data.length > 0 && !currentExperiment) {
          setCurrentExperiment(data[0])
        }
      }
    } catch (err) {
      console.error(err)
    }
  }

  const fetchExperimentAnalytics = async () => {
    if (!currentExperiment) return
    setLoadingWorkspace(true)
    try {
      // Fetch summary
      const sumRes = await fetch(`/api/analytics/summary/${currentExperiment.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (sumRes.ok) {
        const sumData = await sumRes.json()
        setSummaryData(sumData)
      } else {
        setSummaryData(null)
      }

      // Fetch trends
      const trRes = await fetch(`/api/analytics/trends/${currentExperiment.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (trRes.ok) {
        const trData = await trRes.json()
        setTrendData(trData)
      } else {
        setTrendData([])
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoadingWorkspace(false)
    }
  }

  const handleAuthSuccess = (accessToken, userProfile) => {
    localStorage.setItem('token', accessToken)
    setToken(accessToken)
    setUser(userProfile)
    setCurrentTab('overview')
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
    setCurrentExperiment(null)
    setSummaryData(null)
    setTrendData([])
    setCurrentTab('landing')
  }

  // view demo handler: auto logs in with the preloaded credentials
  const handleViewDemo = async () => {
    try {
      const params = new URLSearchParams()
      params.append('username', 'demo@experimentiq.com')
      params.append('password', 'demopassword')

      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params,
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.detail || 'Demo credentials failed.')
      }

      // Profile
      const pRes = await fetch('/api/auth/profile', {
        headers: { Authorization: `Bearer ${data.access_token}` }
      })
      const pData = await pRes.json()

      handleAuthSuccess(data.access_token, pData)
    } catch (err) {
      // Fallback: if server not running or database fails, prompt to register
      alert('Demo credentials failed. Please sign up a local account first!')
      setCurrentTab('auth')
    }
  }

  const handleCreateExperiment = (newExp) => {
    setExperiments(prev => [newExp, ...prev])
    setCurrentExperiment(newExp)
  }

  const handleUpdateExperiment = (updatedExp) => {
    setExperiments(prev => prev.map(e => e.id === updatedExp.id ? updatedExp : e))
    if (currentExperiment?.id === updatedExp.id) {
      setCurrentExperiment(updatedExp)
    }
  }

  const handleDeleteExperiment = (id) => {
    setExperiments(prev => prev.filter(e => e.id !== id))
    if (currentExperiment?.id === id) {
      setCurrentExperiment(null)
      setSummaryData(null)
      setTrendData([])
    }
  }

  // Client-side CSV generator for play/test template
  const downloadSampleCSV = () => {
    const headers = 'User_ID,Version,Converted,Device Type,User Segment,Revenue\n'
    let rows = ''
    
    // Generate 100 sample rows
    // Control A: 50 rows, 10% CR, Variant B: 50 rows, 20% CR
    for (let i = 0; i < 50; i++) {
      const converted = Math.random() < 0.10 ? 1 : 0
      const device = ['Desktop', 'Mobile', 'Tablet'][Math.floor(Math.random() * 3)]
      const segment = ['New', 'Returning'][Math.floor(Math.random() * 2)]
      const revenue = converted ? (Math.random() * 30 + 15).toFixed(2) : '0.00'
      rows += `USR-A-${1000 + i},A,${converted},${device},${segment},${revenue}\n`
    }
    
    for (let i = 0; i < 50; i++) {
      const converted = Math.random() < 0.22 ? 1 : 0
      const device = ['Desktop', 'Mobile', 'Tablet'][Math.floor(Math.random() * 3)]
      const segment = ['New', 'Returning'][Math.floor(Math.random() * 2)]
      const revenue = converted ? (Math.random() * 45 + 20).toFixed(2) : '0.00'
      rows += `USR-B-${2000 + i},B,${converted},${device},${segment},${revenue}\n`
    }

    const csvContent = 'data:text/csv;charset=utf-8,' + encodeURIComponent(headers + rows)
    const a = document.createElement('a')
    a.href = csvContent
    a.download = 'ExperimentIQ_Sample_Dataset.csv'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  // Main UI router
  const renderTabContent = () => {
    switch (currentTab) {
      case 'overview':
        return (
          <DashboardOverview 
            experiments={experiments}
            currentExperiment={currentExperiment}
            summaryData={summaryData}
            trendData={trendData}
            setCurrentTab={setCurrentTab}
            onSelectExperiment={setCurrentExperiment}
          />
        )
      case 'experiments':
        return (
          <ExperimentManager 
            experiments={experiments}
            currentExperiment={currentExperiment}
            onSelectExperiment={setCurrentExperiment}
            onCreateExperiment={handleCreateExperiment}
            onUpdateExperiment={handleUpdateExperiment}
            onDeleteExperiment={handleDeleteExperiment}
            token={token}
            onUploadClicked={() => setCurrentTab('upload')}
          />
        )
      case 'upload':
        return (
          <DataUploader 
            experiment={currentExperiment}
            token={token}
            onUploadSuccess={(dataset) => {
              // Update state to register data is loaded
              const updated = { ...currentExperiment, has_dataset: true }
              handleUpdateExperiment(updated)
              setCurrentTab('overview')
            }}
          />
        )
      case 'analytics':
        return <AnalyticsDashboard summary={summaryData} />
      case 'statistics':
        return <StatsConsole experiment={currentExperiment} token={token} />
      case 'segments':
        return <SegmentAnalysis experiment={currentExperiment} token={token} />
      case 'reports':
        return <ReportCenter experiment={currentExperiment} token={token} />
      case 'settings':
        return (
          <div className="space-y-8 fade-in text-left">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight text-white">Workspace Settings</h2>
              <p className="text-slate-400 text-sm mt-1">Configure profile details and download analytic helpers.</p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-8">
              {/* Profile Card */}
              <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
                <h3 className="text-lg font-bold text-slate-200">User Details</h3>
                <div className="space-y-3.5 text-xs text-slate-350">
                  <div className="flex justify-between border-b border-slate-850 pb-2.5">
                    <span>Full Name:</span>
                    <span className="font-bold text-white">{user?.full_name || 'Demo Analyst'}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-850 pb-2.5">
                    <span>Email Address:</span>
                    <span className="font-bold text-white">{user?.email || 'demo@experimentiq.com'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Account Tier:</span>
                    <span className="text-[10px] text-indigo-400 font-extrabold bg-indigo-950/40 px-2 py-0.5 border border-indigo-500/20 rounded">Enterprise SaaS</span>
                  </div>
                </div>
              </div>

              {/* Data helper card */}
              <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-200 flex items-center gap-1.5">
                    <FileSpreadsheet className="w-5 h-5 text-indigo-400" />
                    CSV Test Template
                  </h3>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                    Download a pre-structured mock CSV containing 100 rows of user conversion and revenue metrics. Perfect for testing database uploads and evaluating the mathematical precision of the Z-Test charts.
                  </p>
                </div>
                <button
                  onClick={downloadSampleCSV}
                  className="w-full mt-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg transition-all cursor-pointer"
                >
                  Download ExperimentIQ_Sample.csv
                </button>
              </div>
            </div>
          </div>
        )
      default:
        return <div className="text-center py-20 text-slate-500">Workspace view not found.</div>
    }
  }

  // Render Landing Page
  if (currentTab === 'landing') {
    return <LandingPage onStart={() => setCurrentTab('auth')} onViewDemo={handleViewDemo} />
  }

  // Render Authentication
  if (currentTab === 'auth') {
    return (
      <AuthForms 
        onAuthSuccess={handleAuthSuccess} 
        onBackToLanding={() => setCurrentTab('landing')} 
      />
    )
  }

  return (
    <div className="min-h-screen pl-64 text-slate-100 flex flex-col">
      {/* Navigation Sidebar */}
      <Sidebar 
        currentTab={currentTab} 
        setCurrentTab={setCurrentTab} 
        user={user} 
        onLogout={handleLogout}
      />
      
      {/* Header Utilities */}
      <Header 
        selectedExperiment={currentExperiment}
        theme={theme}
        toggleTheme={toggleTheme}
      />

      {/* Primary tab content body */}
      <main className="flex-1 p-8 overflow-y-auto max-w-7xl mx-auto w-full">
        {loadingWorkspace && (
          <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold py-2">
            <Activity className="w-4 h-4 animate-spin" />
            <span>Updating workspace caches...</span>
          </div>
        )}
        {renderTabContent()}
      </main>
    </div>
  )
}

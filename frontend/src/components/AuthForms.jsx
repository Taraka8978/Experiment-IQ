import React, { useState } from 'react'
import { Beaker, Eye, EyeOff, Lock, Mail, User, AlertCircle, Loader2 } from 'lucide-react'

export default function AuthForms({ onAuthSuccess, onBackToLanding }) {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (isLogin) {
        // Build URLSearchParams for OAuth2 Password Request Form
        const params = new URLSearchParams()
        params.append('username', email)
        params.append('password', password)

        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: params,
        })

        const text = await response.text()
        let data = {}
        try {
          if (text) data = JSON.parse(text)
        } catch (e) {
          throw new Error(`Server returned status ${response.status}: ${text || 'No description available'}`)
        }

        if (!response.ok) {
          throw new Error(data.detail || 'Incorrect email or password.')
        }

        // Fetch User Profile with the token
        const profileRes = await fetch('/api/auth/profile', {
          headers: {
            Authorization: `Bearer ${data.access_token}`,
          },
        })

        const profileText = await profileRes.text()
        let profileData = {}
        try {
          if (profileText) profileData = JSON.parse(profileText)
        } catch (e) {
          throw new Error('Failed to parse user profile response.')
        }

        if (!profileRes.ok) {
          throw new Error(profileData.detail || 'Failed to fetch user profile.')
        }

        onAuthSuccess(data.access_token, profileData)
      } else {
        // Register User
        const response = await fetch('/api/auth/signup', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email,
            password,
            full_name: fullName,
          }),
        })

        const text = await response.text()
        let data = {}
        try {
          if (text) data = JSON.parse(text)
        } catch (e) {
          throw new Error(`Server returned status ${response.status}: ${text || 'No description available'}`)
        }

        if (!response.ok) {
          throw new Error(data.detail || 'Registration failed. Try a different email.')
        }

        // Auto login after signup
        setIsLogin(true)
        setPassword('')
        alert('Account created successfully! Please log in.')
      }
    } catch (err) {
      setError(err.message || 'An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative">
      <div className="absolute top-10 left-10 flex items-center gap-2 cursor-pointer z-10" onClick={onBackToLanding}>
        <div className="p-1.5 bg-indigo-650 rounded-lg">
          <Beaker className="w-5 h-5 text-white" />
        </div>
        <span className="text-sm font-semibold tracking-wide text-slate-300 hover:text-white">ExperimentIQ</span>
      </div>

      <div className="absolute top-0 right-1/4 w-80 h-80 bg-indigo-600/5 rounded-full blur-[80px] pointer-events-none"></div>
      
      <div className="w-full max-w-md glass-panel p-8 rounded-2xl border border-slate-800 shadow-2xl relative z-10 fade-in">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold text-white">
            {isLogin ? 'Welcome Back' : 'Get Started'}
          </h2>
          <p className="text-slate-400 text-sm mt-2">
            {isLogin ? 'Sign in to access your experiment workspace' : 'Create an account to start analyzing A/B tests'}
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 p-4 bg-red-950/30 border border-red-500/20 text-red-400 rounded-xl text-sm mb-6 fade-in">
            <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {!isLogin && (
            <div>
              <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                <input 
                  type="text" 
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Alex Mercer"
                  required
                  className="w-full pl-10 pr-4 py-3 bg-slate-900/60 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl text-slate-100 placeholder-slate-500 text-sm outline-none transition-all"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full pl-10 pr-4 py-3 bg-slate-900/60 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl text-slate-100 placeholder-slate-500 text-sm outline-none transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
              <input 
                type={showPassword ? 'text' : 'password'} 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full pl-10 pr-10 py-3 bg-slate-900/60 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl text-slate-100 placeholder-slate-500 text-sm outline-none transition-all"
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3.5 text-slate-500 hover:text-slate-300 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-700 disabled:opacity-75 text-white font-semibold rounded-xl shadow-lg shadow-indigo-600/20 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Processing...
              </>
            ) : (
              isLogin ? 'Log In' : 'Create Account'
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-slate-850 text-center">
          <p className="text-slate-450 text-sm">
            {isLogin ? "Don't have an account?" : "Already have an account?"}{' '}
            <button 
              onClick={() => { setIsLogin(!isLogin); setError(''); }}
              className="text-indigo-400 font-bold hover:underline cursor-pointer"
            >
              {isLogin ? 'Sign up' : 'Log in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}

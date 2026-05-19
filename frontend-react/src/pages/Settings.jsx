import { useState, useEffect } from 'react'
import axios from 'axios'
import { 
  User, 
  Shield, 
  CheckCircle2, 
  AlertCircle, 
  Phone, 
  Mail, 
  BarChart3,
  TrendingUp,
  Save,
  Key,
  Filter
} from 'lucide-react'
import DashboardSidebar from '../components/DashboardSidebar'
import { useAuth } from '../hooks/useAuth'

const Settings = () => {
  const { user, refreshUser } = useAuth()
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)
  
  // Profile State
  const [profileData, setProfileData] = useState({
    name: user?.fullname || '',
    phone: user?.phone || ''
  })

  // Password State
  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  })

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.fullname || '',
        phone: user.phone || ''
      })
    }
  }, [user])

  const handleProfileUpdate = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const response = await axios.post('/api/update-profile.php', profileData)
      if (response.data.success) {
        setMessage({ type: 'success', text: response.data.message })
        await refreshUser()
        setTimeout(() => setMessage(null), 3000)
      }
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.error || 'Update failed' })
      setTimeout(() => setMessage(null), 3000)
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    if (passwordData.new_password !== passwordData.confirm_password) {
      setMessage({ type: 'error', text: 'Passwords do not match' })
      return
    }
    
    setLoading(true)
    try {
      const response = await axios.post('/api/change-password.php', passwordData)
      if (response.data.success) {
        setMessage({ type: 'success', text: response.data.message })
        setPasswordData({ current_password: '', new_password: '', confirm_password: '' })
        setTimeout(() => setMessage(null), 3000)
      }
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.error || 'Password change failed' })
      setTimeout(() => setMessage(null), 3000)
    } finally {
      setLoading(false)
    }
  }

  const initials = user?.fullname?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-hidden font-sans text-slate-900">
      <DashboardSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      
      <div className="flex-1 flex flex-col min-w-0 lg:ml-72 overflow-y-auto h-screen relative">
        {/* Background Watermark */}
        <div className="absolute inset-0 z-0 pointer-events-none flex items-center justify-center opacity-[0.03]">
          <img src="/assets/Capstone_logo.png" className="w-[900px] h-auto grayscale" alt="" />
        </div>

        {/* Header Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-gray-100 flex items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-400 hover:text-blue-600 transition"
            >
              <Filter className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-xl font-black text-slate-800 uppercase tracking-tight">Settings</h1>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Manage your account</p>
            </div>
          </div>
        </header>

        <main className="p-8 max-w-5xl mx-auto w-full relative z-10">
          {message && (
            <div className={`mb-8 p-4 rounded-2xl border flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-300 ${
              message.type === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' : 'bg-rose-50 border-rose-100 text-rose-600'
            }`}>
              {message.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
              <span className="text-sm font-black uppercase tracking-wider">{message.text}</span>
            </div>
          )}

          <div className="mb-10">
            <h2 className="text-3xl font-black text-slate-800 mb-1">Account Settings</h2>
            <p className="text-sm text-slate-400 font-medium">Update your profile and security preferences.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Forms */}
            <div className="lg:col-span-2 space-y-8">
              {/* Profile Section */}
              <section className="bg-white/60 backdrop-blur-md rounded-[2.5rem] border border-white/40 p-8 shadow-sm">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-100">
                    <User className="w-5 h-5" />
                  </div>
                  <h2 className="text-lg font-black text-slate-800 uppercase tracking-tight">Profile Information</h2>
                </div>

                <form onSubmit={handleProfileUpdate} className="space-y-8">
                  <div className="flex items-center gap-6 mb-8">
                    <div className="w-24 h-24 rounded-[2rem] bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center text-white font-black text-3xl shadow-xl shadow-blue-200 ring-4 ring-white">
                      {initials}
                    </div>
                    <div>
                      <h3 className="font-black text-slate-800 text-xl tracking-tight">{user?.fullname}</h3>
                      <p className="text-slate-400 text-sm font-medium flex items-center gap-2 mt-1">
                        <Mail className="w-4 h-4 text-blue-500" />
                        {user?.email}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Full Name</label>
                      <input 
                        type="text" 
                        value={profileData.name}
                        onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm text-slate-800 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 transition-all font-medium"
                        placeholder="Your full name"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Phone Number</label>
                      <div className="relative">
                        <Phone className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input 
                          type="tel" 
                          value={profileData.phone}
                          onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                          className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-5 py-4 text-sm text-slate-800 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 transition-all font-medium"
                          placeholder="09123456789"
                        />
                      </div>
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    disabled={loading}
                    className="flex items-center gap-3 bg-blue-600 hover:bg-blue-700 text-white px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl shadow-blue-200 active:scale-95 disabled:opacity-50 disabled:scale-100"
                  >
                    <Save className="w-4 h-4" />
                    Save Changes
                  </button>
                </form>
              </section>

              {/* Password Section */}
              <section className="bg-white/60 backdrop-blur-md rounded-[2.5rem] border border-white/40 p-8 shadow-sm">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600 border border-amber-100">
                    <Key className="w-5 h-5" />
                  </div>
                  <h2 className="text-lg font-black text-slate-800 uppercase tracking-tight">Security & Password</h2>
                </div>

                <form onSubmit={handlePasswordChange} className="space-y-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Current Password</label>
                    <input 
                      type="password" 
                      value={passwordData.current_password}
                      onChange={(e) => setPasswordData({...passwordData, current_password: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm text-slate-800 focus:outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500/50 transition-all font-medium"
                      placeholder="••••••••"
                      required
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">New Password</label>
                      <input 
                        type="password" 
                        value={passwordData.new_password}
                        onChange={(e) => setPasswordData({...passwordData, new_password: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm text-slate-800 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 transition-all font-medium"
                        placeholder="••••••••"
                        required
                        minLength={6}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Confirm New Password</label>
                      <input 
                        type="password" 
                        value={passwordData.confirm_password}
                        onChange={(e) => setPasswordData({...passwordData, confirm_password: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm text-slate-800 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 transition-all font-medium"
                        placeholder="••••••••"
                        required
                        minLength={6}
                      />
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    disabled={loading}
                    className="flex items-center gap-3 bg-slate-800 hover:bg-slate-900 text-white px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl shadow-slate-200 active:scale-95 disabled:opacity-50 disabled:scale-100"
                  >
                    <Shield className="w-4 h-4" />
                    Update Password
                  </button>
                </form>
              </section>
            </div>

            {/* Right Column - Account Stats Card */}
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[2.5rem] p-8 shadow-2xl shadow-blue-200 sticky top-28">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center text-white backdrop-blur-md border border-white/20">
                    <BarChart3 className="w-6 h-6" />
                  </div>
                  <h3 className="font-black text-white uppercase tracking-tight">Account Stats</h3>
                </div>

                <div className="space-y-8">
                  <div className="flex items-center justify-between">
                    <div className="text-white/70 text-[10px] font-black uppercase tracking-widest">Role</div>
                    <div className="text-white font-black text-xs uppercase tracking-widest bg-white/10 px-4 py-1.5 rounded-xl backdrop-blur-sm border border-white/10">
                      {user?.role}
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="text-white/70 text-[10px] font-black uppercase tracking-widest">Verified</div>
                    <div className="text-white font-black text-xs flex items-center gap-2 uppercase tracking-widest">
                      {user?.is_verified ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          <span className="text-emerald-400">Verified</span>
                        </>
                      ) : (
                        <span className="text-white/50">Unverified</span>
                      )}
                    </div>
                  </div>
                  <div className="pt-8 border-t border-white/10">
                    <div className="flex items-center gap-2 mb-4 text-white/70">
                      <TrendingUp className="w-4 h-4" />
                      <span className="text-[10px] font-black uppercase tracking-[0.2em]">Trust Score</span>
                    </div>
                    <div className="w-full bg-white/10 h-3 rounded-full overflow-hidden backdrop-blur-md p-1">
                      <div className="bg-emerald-400 h-full rounded-full w-[85%] shadow-[0_0_15px_rgba(52,211,153,0.6)]"></div>
                    </div>
                    <div className="mt-3 text-[10px] text-white/50 font-black text-right tracking-widest">85 / 100</div>
                  </div>
                </div>

                <div className="mt-10 pt-8 border-t border-white/10">
                  <p className="text-[10px] text-white/40 font-black uppercase tracking-[0.3em] leading-relaxed text-center">
                    Member since {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default Settings

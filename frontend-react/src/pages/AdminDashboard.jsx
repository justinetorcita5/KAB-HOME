import { useState, useEffect } from 'react'
import { 
  Users, 
  Building, 
  Mail, 
  Eye, 
  Star, 
  Clock, 
  TrendingUp, 
  ArrowUpRight, 
  Activity,
  Menu,
  CheckCircle2,
  AlertCircle
} from 'lucide-react'
import { motion } from 'framer-motion'
import axios from 'axios'
import DashboardSidebar from '../components/DashboardSidebar'
import { useAuth } from '../hooks/useAuth'

const AdminDashboard = () => {
  const { user } = useAuth()
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [stats, setStats] = useState(null)
  const [activity, setActivity] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [overviewRes, activityRes] = await Promise.all([
          axios.get('/backend/api/analytics.php?action=overview'),
          axios.get('/backend/api/analytics.php?action=activity')
        ])
        if (overviewRes.data.success) setStats(overviewRes.data.data)
        if (activityRes.data.success) setActivity(activityRes.data.activity)
      } catch (err) {
        console.error('Error fetching admin analytics:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (!user || user.role !== 'admin') {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="text-center p-8 bg-white rounded-[2rem] shadow-xl border border-slate-100 max-w-md">
          <AlertCircle className="w-16 h-16 text-rose-500 mx-auto mb-6" />
          <h1 className="text-2xl font-black text-slate-800 uppercase tracking-tight mb-2">Access Denied</h1>
          <p className="text-slate-500 font-medium mb-8 text-sm">You do not have administrative privileges to view this page.</p>
          <a href="/" className="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white font-black px-8 py-3 rounded-xl text-xs uppercase tracking-widest transition shadow-lg shadow-blue-600/20">Return Home</a>
        </div>
      </div>
    )
  }

  const statCards = stats ? [
    { label: 'Total Users', val: stats.total_users, icon: Users, color: 'text-blue-600', bg: 'bg-blue-500/10' },
    { label: 'Properties', val: stats.total_properties, icon: Building, color: 'text-emerald-600', bg: 'bg-emerald-500/10' },
    { label: 'Inquiries', val: stats.total_inquiries, icon: Mail, color: 'text-amber-600', bg: 'bg-amber-500/10' },
    { label: 'Total Views', val: stats.total_views.toLocaleString(), icon: Eye, color: 'text-indigo-600', bg: 'bg-indigo-500/10' },
    { label: 'Avg Rating', val: stats.avg_rating, icon: Star, color: 'text-rose-600', bg: 'bg-rose-500/10' },
    { label: 'Pending Approval', val: stats.pending_approval, icon: Clock, color: 'text-orange-600', bg: 'bg-orange-500/10' },
  ] : []

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-hidden font-sans">
      <DashboardSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      
      <div className="flex-1 flex flex-col min-w-0 lg:ml-72 overflow-y-auto h-screen relative">
        {/* Background Watermark */}
        <div className="absolute inset-0 z-0 pointer-events-none flex items-center justify-center opacity-[0.03]">
          <img src="/assets/Capstone_logo.png" className="w-[900px] h-auto grayscale" alt="" />
        </div>

        {/* Header Bar */}
        <header className="sticky top-0 z-30 h-20 bg-white/80 backdrop-blur-md border-b border-gray-100 flex items-center justify-between px-8">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-400 hover:text-blue-600 transition"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Admin Overview</h1>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Platform analytics & control panel</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-emerald-50 text-emerald-600 px-4 py-2 rounded-full border border-emerald-100">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
              <span className="text-[10px] font-black uppercase tracking-widest">System Online</span>
            </div>
          </div>
        </header>

        <main className="p-8 max-w-7xl w-full mx-auto relative z-10">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {loading ? (
              [...Array(6)].map((_, i) => (
                <div key={i} className="h-32 bg-white/60 backdrop-blur-sm rounded-3xl animate-pulse border border-white/40 shadow-sm" />
              ))
            ) : (
              statCards.map((s, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="group bg-white/70 backdrop-blur-md p-6 rounded-[2rem] border border-white/40 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-xl hover:shadow-blue-900/5 transition-all duration-300 relative overflow-hidden"
                >
                  <div className={`absolute top-0 right-0 w-24 h-24 ${s.bg} rounded-bl-[4rem] opacity-30 -mr-6 -mt-6 transition-transform group-hover:scale-110 duration-500`}></div>
                  <div className="flex items-start justify-between relative z-10">
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">{s.label}</p>
                      <h3 className="text-3xl font-black text-slate-800">{s.val}</h3>
                    </div>
                    <div className={`w-12 h-12 ${s.bg} rounded-2xl flex items-center justify-center border border-white/40 shadow-sm`}>
                      <s.icon className={`w-6 h-6 ${s.color}`} />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-2 relative z-10">
                    <div className="flex -space-x-2">
                      {[1, 2, 3].map(j => (
                        <div key={j} className="w-5 h-5 rounded-full border-2 border-white bg-slate-200"></div>
                      ))}
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active growth</span>
                  </div>
                </motion.div>
              ))
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Recent Activity */}
            <div className="lg:col-span-2">
              <div className="flex items-center justify-between mb-6 px-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center shadow-lg shadow-slate-900/20">
                    <Activity className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">Recent Activity</h2>
                </div>
                <button className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] hover:bg-blue-50 px-4 py-2 rounded-xl transition">View Logs</button>
              </div>

              <div className="bg-white/60 backdrop-blur-md rounded-[2.5rem] border border-white/40 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
                {loading ? (
                  <div className="p-12 space-y-6">
                    {[1, 2, 3, 4, 5].map(i => (
                      <div key={i} className="h-12 bg-slate-100/50 rounded-2xl animate-pulse" />
                    ))}
                  </div>
                ) : activity.length === 0 ? (
                  <div className="p-20 text-center">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100">
                      <Activity className="w-8 h-8 text-slate-200" />
                    </div>
                    <p className="text-slate-400 font-bold text-xs uppercase tracking-[0.2em]">No recent activity detected</p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {activity.map((item, idx) => (
                      <div key={idx} className="group p-6 flex items-center gap-5 hover:bg-white transition-colors duration-300">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110 ${
                          item.type === 'property' ? 'bg-emerald-50 text-emerald-500 border border-emerald-100' :
                          item.type === 'inquiry' ? 'bg-blue-50 text-blue-500 border border-blue-100' :
                          'bg-rose-50 text-rose-500 border border-rose-100'
                        }`}>
                          {item.type === 'property' ? <Building size={20} /> :
                           item.type === 'inquiry' ? <Mail size={20} /> :
                           <Star size={20} />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-black text-slate-800 uppercase tracking-tight truncate">{item.label}</p>
                          <div className="flex items-center gap-3 mt-0.5">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.actor}</span>
                            <div className="w-1 h-1 bg-slate-200 rounded-full"></div>
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.type}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{new Date(item.ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                          <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mt-0.5">{new Date(item.ts).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</p>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <ArrowUpRight className="w-4 h-4 text-slate-400" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Quick Links / Status */}
            <div className="lg:col-span-1">
              <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight mb-6 px-2">Quick Actions</h2>
              <div className="space-y-4">
                {[
                  { label: 'Manage Users', desc: 'Active platform accounts', icon: Users, path: '/admin/users', color: 'bg-blue-600' },
                  { label: 'Verify Listings', desc: 'Approve pending properties', icon: Building, path: '/admin/listings', color: 'bg-emerald-600' },
                  { label: 'Platform Reports', desc: 'Export platform data', icon: TrendingUp, path: '/admin/reports', color: 'bg-slate-900' },
                ].map((action, i) => (
                  <a 
                    key={i}
                    href={action.path}
                    className="group flex items-center gap-4 p-5 bg-white/70 backdrop-blur-md rounded-3xl border border-white/40 shadow-sm hover:shadow-xl hover:shadow-slate-900/5 transition-all duration-300"
                  >
                    <div className={`w-12 h-12 ${action.color} rounded-2xl flex items-center justify-center shadow-lg shadow-blue-600/20 group-hover:scale-110 transition-transform`}>
                      <action.icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest">{action.label}</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">{action.desc}</p>
                    </div>
                  </a>
                ))}
              </div>

              {/* Status Board */}
              <div className="mt-10 bg-slate-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-2xl shadow-slate-900/40">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 rounded-bl-[5rem] -mr-8 -mt-8"></div>
                <h3 className="text-lg font-black uppercase tracking-widest mb-6 relative z-10">System Status</h3>
                <div className="space-y-6 relative z-10">
                  {[
                    { label: 'API Server', status: 'Optimal', color: 'bg-emerald-500' },
                    { label: 'Database', status: 'Online', color: 'bg-emerald-500' },
                    { label: 'Asset Storage', status: 'Healthy', color: 'bg-emerald-500' },
                  ].map((s, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{s.label}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black uppercase tracking-widest">{s.status}</span>
                        <div className={`w-2 h-2 ${s.color} rounded-full shadow-[0_0_8px_rgb(16,185,129)]`}></div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-8 pt-6 border-t border-white/10 flex items-center justify-between">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Last Scan</span>
                  <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Just now</span>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default AdminDashboard

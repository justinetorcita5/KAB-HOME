import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { 
  Plus, 
  Menu, 
  Home as HomeIcon, 
  Clock, 
  Eye, 
  Mail, 
  Heart, 
  Building, 
  ChevronRight
} from 'lucide-react'
import { motion } from 'framer-motion'
import axios from 'axios'
import { useAuth } from '../hooks/useAuth'
import DashboardSidebar from '../components/DashboardSidebar'

const Dashboard = () => {
  const { user } = useAuth()
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [data, setData] = useState({
    stats: { active: 0, pending: 0, views: 0, newInquiries: 0, favorites: 0 },
    recentListings: [],
    recentInquiries: []
  })

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await axios.get('/api/get-dashboard-data.php')
        if (res.data.success) {
          setData({
            stats: res.data.stats,
            recentListings: res.data.recentListings,
            recentInquiries: res.data.recentInquiries
          })
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err)
      }
    }
    fetchDashboardData()
  }, [])

  if (!user) return null

  const getImageUrl = (path) => {
    if (!path) return 'https://placehold.co/100x75/e2e8f0/94a3b8?text=No+Img'
    if (path.startsWith('http')) return path
    if (path.startsWith('/')) return path
    return `/assets/uploads/${path}`
  }

  const statCards = [
    { icon: HomeIcon, color: 'text-green-600', val: data.stats.active, label: 'Active Listings', bg: 'bg-green-500/10' },
    { icon: Clock, color: 'text-amber-600', val: data.stats.pending, label: 'Pending', bg: 'bg-amber-500/10' },
    { icon: Eye, color: 'text-blue-600', val: data.stats.views.toLocaleString(), label: 'Total Views', bg: 'bg-blue-500/10' },
    { icon: Mail, color: 'text-red-600', val: data.stats.newInquiries, label: 'New Inquiries', bg: 'bg-red-500/10' },
    { icon: Heart, color: 'text-pink-600', val: data.stats.favorites, label: 'Saved by Users', bg: 'bg-pink-500/10' },
  ]

  return (
    <div className="min-h-screen flex overflow-hidden">
      <DashboardSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-72 overflow-y-auto h-screen relative">
        
        {/* Large Watermark Logo */}
        <div className="absolute inset-0 z-0 pointer-events-none flex items-center justify-center opacity-[0.05]">
          <img src="/assets/Capstone_logo.png" className="w-[850px] h-auto grayscale" alt="" />
        </div>

        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 h-20 bg-white/80 backdrop-blur-md border-b border-gray-100 flex items-center justify-between px-8">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)} 
              className="lg:hidden p-2 text-gray-500 hover:text-blue-600 transition-colors"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Dashboard</h1>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Welcome back, {user.fullname?.split(' ')[0] || user.name?.split(' ')[0]}!</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link 
              to="/dashboard/add-listing"
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-2xl px-6 py-3 text-[11px] uppercase tracking-widest transition shadow-xl shadow-blue-600/20 active:scale-95"
            >
              <Plus className="w-4 h-4" />
              Add Listing
            </Link>
          </div>
        </header>

        <main className="p-8 max-w-7xl w-full mx-auto relative z-10">
          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8 mb-12">
            {statCards.map((card, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white/60 backdrop-blur-md rounded-[2.5rem] p-8 border border-white/40 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all group relative overflow-hidden"
              >
                <div className={`absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 rounded-full ${card.bg} opacity-20 blur-2xl group-hover:scale-150 transition-transform duration-500`}></div>
                <div className={`w-14 h-14 rounded-2xl ${card.bg} flex items-center justify-center mb-8 group-hover:scale-110 transition-transform relative z-10`}>
                  <card.icon className={`w-7 h-7 ${card.color}`} />
                </div>
                <div className="text-4xl font-black text-slate-900 leading-none mb-3 relative z-10">{card.val}</div>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest relative z-10">{card.label}</div>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            {/* Recent Listings */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white/60 backdrop-blur-md rounded-[2.5rem] border border-white/40 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden flex flex-col"
            >
              <div className="px-8 py-7 border-b border-slate-100/50 flex items-center justify-between bg-white/30">
                <h3 className="font-black text-slate-800 flex items-center gap-4 text-[15px] uppercase tracking-[0.15em]">
                  <div className="w-10 h-10 rounded-xl bg-blue-600/10 flex items-center justify-center">
                    <Building className="w-5 h-5 text-blue-600" />
                  </div>
                  Recent Listings
                </h3>
                <Link to="/dashboard/manage-listings" className="group text-blue-600 text-[11px] hover:text-blue-700 font-black flex items-center gap-2 transition-colors uppercase tracking-[0.2em] bg-blue-50 px-4 py-2 rounded-full">
                  View All <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>
              <div className="flex-1 p-8">
                {data.recentListings.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center">
                    <div className="w-24 h-24 bg-blue-50/50 rounded-full flex items-center justify-center mx-auto mb-8 ring-8 ring-blue-50/20">
                      <HomeIcon className="w-10 h-10 text-blue-200" />
                    </div>
                    <p className="text-lg font-bold text-slate-400 mb-2">No listings yet.</p>
                    <p className="text-sm text-slate-400 mb-6 font-medium">Start earning by listing your first property on KAB-HOME.</p>
                    <Link to="/dashboard/add-listing" className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-black px-8 py-3.5 rounded-2xl text-sm transition shadow-lg shadow-blue-600/30 hover:-translate-y-0.5 uppercase tracking-widest active:scale-95">
                      Add Listing
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {data.recentListings.map((item, i) => (
                      <div key={i} className="group flex items-center gap-5 bg-white p-4 rounded-3xl border border-slate-100 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-600/5 transition-all cursor-pointer">
                        <div className="w-20 h-20 rounded-2xl overflow-hidden bg-slate-100 flex-shrink-0">
                          <img src={getImageUrl(item.primary_image)} className="w-full h-full object-cover transition-transform group-hover:scale-110" alt="" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-black text-slate-800 text-base line-clamp-1 mb-1 group-hover:text-blue-600 transition-colors">{item.title}</h4>
                          <div className="flex items-center gap-4">
                            <span className="text-blue-600 font-bold text-sm">₱{item.price_min.toLocaleString()}</span>
                            <div className="w-1.5 h-1.5 rounded-full bg-slate-200"></div>
                            <span className={`text-[10px] font-black uppercase tracking-widest ${item.status === 'approved' ? 'text-green-500' : 'text-amber-500'}`}>
                              {item.status}
                            </span>
                          </div>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all">
                          <ChevronRight className="w-5 h-5" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>

            {/* Recent Inquiries */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white/60 backdrop-blur-md rounded-[2.5rem] border border-white/40 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden flex flex-col"
            >
              <div className="px-8 py-7 border-b border-slate-100/50 flex items-center justify-between bg-white/30">
                <h3 className="font-black text-slate-800 flex items-center gap-4 text-[15px] uppercase tracking-[0.15em]">
                  <div className="w-10 h-10 rounded-xl bg-rose-600/10 flex items-center justify-center">
                    <Mail className="w-5 h-5 text-rose-500" />
                  </div>
                  Recent Inquiries
                </h3>
                <Link to="/dashboard/inquiries" className="group text-blue-600 text-[11px] hover:text-blue-700 font-black flex items-center gap-2 transition-colors uppercase tracking-[0.2em] bg-blue-50 px-4 py-2 rounded-full">
                  View All <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>
              <div className="flex-1 p-8">
                {data.recentInquiries.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center">
                    <div className="w-24 h-24 bg-rose-50/50 rounded-full flex items-center justify-center mx-auto mb-8 ring-8 ring-rose-50/20">
                      <Mail className="w-10 h-10 text-rose-200" />
                    </div>
                    <p className="text-lg font-bold text-slate-400 mb-2">No inquiries yet.</p>
                    <p className="text-sm text-slate-400 font-medium font-medium">Your inquiries from potential tenants will appear here.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {data.recentInquiries.map((item, i) => (
                      <div key={i} className="group flex items-center gap-5 bg-white p-5 rounded-3xl border border-slate-100 hover:border-rose-200 hover:shadow-xl hover:shadow-rose-600/5 transition-all cursor-pointer">
                        <div className="w-14 h-14 rounded-2xl bg-rose-50 flex items-center justify-center flex-shrink-0 group-hover:bg-rose-500 group-hover:text-white transition-all">
                          <Mail className="w-6 h-6" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-black text-slate-800 text-base line-clamp-1 mb-1">{item.name}</h4>
                          <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest line-clamp-1">On: {item.listing_title}</p>
                        </div>
                        <div className="text-right">
                          <div className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">
                            {new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </div>
                          <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center mx-auto group-hover:bg-rose-600 group-hover:text-white transition-all">
                            <ChevronRight className="w-4 h-4" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default Dashboard

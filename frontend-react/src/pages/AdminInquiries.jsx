import { useState, useEffect } from 'react'
import { 
  Mail, 
  Search, 
  Filter, 
  Building, 
  User, 
  Calendar,
  Menu,
  AlertCircle,
  Clock,
  ArrowUpRight,
  MessageCircle,
  Loader2,
  CheckCircle2,
  Tag
} from 'lucide-react'
import { motion } from 'framer-motion'
import axios from 'axios'
import DashboardSidebar from '../components/DashboardSidebar'
import { useAuth } from '../hooks/useAuth'

const AdminInquiries = () => {
  const { user } = useAuth()
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [inquiries, setInquiries] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')

  useEffect(() => {
    fetchInquiries()
  }, [])

  const fetchInquiries = async () => {
    try {
      const res = await axios.get('/backend/api/inquiries.php?action=list')
      if (res.data.success) {
        setInquiries(res.data.inquiries)
      }
    } catch (err) {
      console.error('Error fetching inquiries:', err)
    } finally {
      setLoading(false)
    }
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="text-center p-8 bg-white rounded-[2rem] shadow-xl border border-slate-100 max-w-md">
          <AlertCircle className="w-16 h-16 text-rose-500 mx-auto mb-6" />
          <h1 className="text-2xl font-black text-slate-800 uppercase tracking-tight mb-2">Access Denied</h1>
          <p className="text-slate-500 font-medium mb-8 text-sm">Administrative privileges required.</p>
          <a href="/" className="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white font-black px-8 py-3 rounded-xl text-xs uppercase tracking-widest transition shadow-lg shadow-blue-600/20">Return Home</a>
        </div>
      </div>
    )
  }

  const filteredInquiries = inquiries.filter(i => {
    const matchesSearch = i.property_title?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          i.tenant_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          i.owner_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          i.message?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'all' || i.status === filterStatus
    return matchesSearch && matchesStatus
  })

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-hidden font-sans">
      <DashboardSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      
      <div className="flex-1 flex flex-col min-w-0 lg:ml-72 overflow-y-auto h-screen relative">
        <header className="sticky top-0 z-30 h-20 bg-white/80 backdrop-blur-md border-b border-gray-100 flex items-center justify-between px-8">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden p-2 text-slate-400 hover:text-blue-600 transition">
              <Menu className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Global Inquiries</h1>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Platform communication logs</p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-slate-100 px-4 py-2 rounded-xl border border-slate-200">
            <Mail className="w-4 h-4 text-slate-500" />
            <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">{inquiries.length} Total Messages</span>
          </div>
        </header>

        <main className="p-8 max-w-7xl w-full mx-auto relative z-10">
          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <div className="relative flex-1 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
              <input 
                type="text" 
                placeholder="SEARCH MESSAGES, TENANTS, OR OWNERS..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-white/70 backdrop-blur-md border border-white/40 rounded-2xl text-[10px] font-black uppercase tracking-widest focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none"
              />
            </div>
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-6 py-4 bg-white/70 backdrop-blur-md border border-white/40 rounded-2xl text-[10px] font-black uppercase tracking-widest focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none cursor-pointer"
            >
              <option value="all">ALL STATUS</option>
              <option value="new">NEW</option>
              <option value="read">READ</option>
              <option value="replied">REPLIED</option>
            </select>
          </div>

          <div className="bg-white/60 backdrop-blur-md rounded-[2.5rem] border border-white/40 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900/5 border-b border-slate-100">
                    <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Property</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Communication</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Status</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    [...Array(5)].map((_, i) => (
                      <tr key={i} className="animate-pulse">
                        <td colSpan="4" className="px-8 py-8"><div className="h-12 bg-slate-100 rounded-2xl" /></td>
                      </tr>
                    ))
                  ) : filteredInquiries.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="px-8 py-20 text-center">
                        <Mail className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No inquiries found matching your criteria</p>
                      </td>
                    </tr>
                  ) : (
                    filteredInquiries.map((i) => (
                      <tr key={i.id} className="group hover:bg-white transition-colors">
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center border border-blue-100">
                              <Building size={18} />
                            </div>
                            <div>
                              <div className="text-sm font-black text-slate-800 uppercase tracking-tight truncate max-w-[200px]">{i.property_title}</div>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Owner: {i.owner_name}</span>
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <div className="max-w-md">
                            <p className="text-sm text-slate-600 font-medium line-clamp-2 italic mb-1">"{i.message}"</p>
                            <div className="flex items-center gap-2">
                              <User size={10} className="text-slate-400" />
                              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">From: {i.tenant_name}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border ${
                            i.status === 'new' ? 'bg-blue-50 text-blue-600 border-blue-100' : 
                            i.status === 'read' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                            'bg-emerald-50 text-emerald-600 border-emerald-100'
                          }`}>
                            <div className={`w-1.5 h-1.5 rounded-full ${
                              i.status === 'new' ? 'bg-blue-500' : 
                              i.status === 'read' ? 'bg-amber-500' : 
                              'bg-emerald-500'
                            }`}></div>
                            <span className="text-[10px] font-black uppercase tracking-widest">{i.status}</span>
                          </div>
                        </td>
                        <td className="px-8 py-6 text-right">
                          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{new Date(i.created_at).toLocaleDateString()}</div>
                          <div className="text-[10px] font-black text-slate-300 uppercase tracking-widest mt-0.5">{new Date(i.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default AdminInquiries

import { useState, useEffect } from 'react'
import { 
  Building, 
  Search, 
  Filter, 
  CheckCircle2, 
  XCircle, 
  Eye, 
  MapPin, 
  Clock, 
  DollarSign,
  Menu,
  AlertCircle,
  ExternalLink,
  Loader2
} from 'lucide-react'
import { motion } from 'framer-motion'
import axios from 'axios'
import DashboardSidebar from '../components/DashboardSidebar'
import { useAuth } from '../hooks/useAuth'

const AdminListings = () => {
  const { user } = useAuth()
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('pending')
  const [processingId, setProcessingId] = useState(null)

  useEffect(() => {
    fetchListings()
  }, [])

  const fetchListings = async () => {
    try {
      const res = await axios.get('/backend/api/properties.php?action=list_all')
      if (res.data.success) {
        setListings(res.data.properties)
      }
    } catch (err) {
      console.error('Error fetching listings:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleAction = async (id, action) => {
    let reason = null
    if (action === 'reject') {
      reason = prompt('Please provide a reason for rejection:', 'Does not meet requirements')
      if (reason === null) return // User cancelled
    }

    setProcessingId(id)
    try {
      const res = await axios.post(`/backend/api/properties.php?action=${action}`, {
        id: id,
        reason: reason
      })
      if (res.data.success) {
        setListings(prev => prev.map(l => 
          l.id === id ? { ...l, status: action === 'approve' ? 'approved' : 'rejected', rejection_reason: reason } : l
        ))
      }
    } catch (err) {
      console.error(`Error ${action}ing listing:`, err)
    } finally {
      setProcessingId(null)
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

  const filteredListings = listings.filter(l => {
    const matchesSearch = l.title?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          l.address?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'all' || l.status === filterStatus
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
              <h1 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Listing Approvals</h1>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Platform inventory management</p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-slate-100 px-4 py-2 rounded-xl border border-slate-200">
            <Building className="w-4 h-4 text-slate-500" />
            <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">{listings.length} Total Properties</span>
          </div>
        </header>

        <main className="p-8 max-w-7xl w-full mx-auto relative z-10">
          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <div className="relative flex-1 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
              <input 
                type="text" 
                placeholder="SEARCH PROPERTIES..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-white/70 backdrop-blur-md border border-white/40 rounded-2xl text-[10px] font-black uppercase tracking-widest focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none"
              />
            </div>
            <div className="flex gap-4">
              <select 
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-6 py-4 bg-white/70 backdrop-blur-md border border-white/40 rounded-2xl text-[10px] font-black uppercase tracking-widest focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none cursor-pointer"
              >
                <option value="pending">PENDING APPROVAL</option>
                <option value="approved">APPROVED</option>
                <option value="rejected">REJECTED</option>
                <option value="all">ALL STATUS</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {loading ? (
              [...Array(3)].map((_, i) => (
                <div key={i} className="h-48 bg-white/60 rounded-[2.5rem] animate-pulse border border-white/40 shadow-sm" />
              ))
            ) : filteredListings.length === 0 ? (
              <div className="p-20 text-center bg-white/60 backdrop-blur-md rounded-[2.5rem] border border-white/40">
                <Building className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No properties found in this category</p>
              </div>
            ) : (
              filteredListings.map((l) => (
                <motion.div 
                  key={l.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="group bg-white/70 backdrop-blur-md rounded-[2.5rem] border border-white/40 shadow-sm hover:shadow-xl hover:shadow-slate-900/5 transition-all duration-300 overflow-hidden flex flex-col md:flex-row"
                >
                  <div className="w-full md:w-64 h-48 md:h-auto relative overflow-hidden">
                    <img 
                      src={l.thumbnail || '/assets/placeholder-house.jpg'} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      alt={l.title}
                    />
                    <div className="absolute top-4 left-4">
                      <div className={`px-3 py-1.5 rounded-lg backdrop-blur-md border text-[10px] font-black uppercase tracking-widest ${
                        l.status === 'pending' ? 'bg-amber-500/80 text-white border-amber-400' :
                        l.status === 'approved' ? 'bg-emerald-500/80 text-white border-emerald-400' :
                        'bg-rose-500/80 text-white border-rose-400'
                      }`}>
                        {l.status}
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 p-8 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight truncate">{l.title}</h3>
                        <div className="flex items-center gap-1 text-blue-600">
                          <DollarSign className="w-4 h-4" />
                          <span className="text-sm font-black tracking-tight">{Number(l.price_min).toLocaleString()} - {Number(l.price_max).toLocaleString()}</span>
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap gap-4 text-slate-400 mb-6">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5" />
                          <span className="text-[10px] font-black uppercase tracking-widest">{l.barangay_name || 'Bacolod City'}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          <span className="text-[10px] font-black uppercase tracking-widest">Added {new Date(l.created_at).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Eye className="w-3.5 h-3.5" />
                          <span className="text-[10px] font-black uppercase tracking-widest">{l.views || 0} Views</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-[10px] font-black text-slate-600 uppercase">
                          {l.owner_name?.charAt(0) || 'O'}
                        </div>
                        <div className="flex-1">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Owner/Landlord</p>
                          <p className="text-xs font-black text-slate-700 uppercase tracking-tight mt-1">{l.owner_name}</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-3 mt-8">
                      <a 
                        href={`/listing-detail/${l.id}`} 
                        target="_blank"
                        className="p-3 bg-white text-slate-400 border border-slate-100 rounded-xl hover:bg-slate-50 hover:text-slate-600 transition shadow-sm"
                        title="View Full Details"
                      >
                        <ExternalLink className="w-5 h-5" />
                      </a>
                      
                      {l.status === 'pending' && (
                        <>
                          <button 
                            onClick={() => handleAction(l.id, 'reject')}
                            disabled={processingId === l.id}
                            className="flex items-center gap-2 px-6 py-3 bg-white text-rose-600 border border-rose-100 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-50 transition shadow-sm disabled:opacity-50"
                          >
                            <XCircle className="w-4 h-4" />
                            Reject
                          </button>
                          <button 
                            onClick={() => handleAction(l.id, 'approve')}
                            disabled={processingId === l.id}
                            className="flex items-center gap-2 px-8 py-3 bg-emerald-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-700 hover:shadow-lg hover:shadow-emerald-600/20 transition shadow-sm disabled:opacity-50"
                          >
                            {processingId === l.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                            Approve Listing
                          </button>
                        </>
                      )}
                      
                      {l.status === 'approved' && (
                        <button 
                          onClick={() => handleAction(l.id, 'reject')}
                          disabled={processingId === l.id}
                          className="flex items-center gap-2 px-6 py-3 bg-white text-slate-400 border border-slate-100 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-50 hover:text-rose-600 hover:border-rose-100 transition shadow-sm disabled:opacity-50"
                        >
                          Revoke Approval
                        </button>
                      )}

                      {l.status === 'rejected' && (
                        <button 
                          onClick={() => handleAction(l.id, 'approve')}
                          disabled={processingId === l.id}
                          className="flex items-center gap-2 px-6 py-3 bg-white text-slate-400 border border-slate-100 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-100 transition shadow-sm disabled:opacity-50"
                        >
                          Approve Now
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </main>
      </div>
    </div>
  )
}

export default AdminListings

import { useState, useEffect } from 'react'
import { 
  Star, 
  Trash2, 
  Search, 
  Filter, 
  Building, 
  User, 
  Calendar,
  Menu,
  AlertCircle,
  CheckCircle2,
  Loader2,
  MessageSquare
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import axios from 'axios'
import DashboardSidebar from '../components/DashboardSidebar'
import { useAuth } from '../hooks/useAuth'

const AdminReviews = () => {
  const { user } = useAuth()
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [processingId, setProcessingId] = useState(null)

  useEffect(() => {
    fetchReviews()
  }, [])

  const fetchReviews = async () => {
    try {
      const res = await axios.get('/backend/api/reviews.php?action=list_all')
      if (res.data.success) {
        setReviews(res.data.reviews)
      }
    } catch (err) {
      console.error('Error fetching reviews:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this review? This action cannot be undone.')) return
    
    setProcessingId(id)
    try {
      const res = await axios.delete(`/backend/api/reviews.php?action=delete&id=${id}`)
      if (res.data.success) {
        setReviews(prev => prev.filter(r => r.id !== id))
      }
    } catch (err) {
      console.error('Error deleting review:', err)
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

  const filteredReviews = reviews.filter(r => 
    r.fullname?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.comment?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.property_title?.toLowerCase().includes(searchTerm.toLowerCase())
  )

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
              <h1 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Review Moderation</h1>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Platform feedback control</p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-slate-100 px-4 py-2 rounded-xl border border-slate-200">
            <MessageSquare className="w-4 h-4 text-slate-500" />
            <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">{reviews.length} Total Reviews</span>
          </div>
        </header>

        <main className="p-8 max-w-7xl w-full mx-auto relative z-10">
          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <div className="relative flex-1 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
              <input 
                type="text" 
                placeholder="SEARCH REVIEWS, USERS, OR PROPERTIES..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-white/70 backdrop-blur-md border border-white/40 rounded-2xl text-[10px] font-black uppercase tracking-widest focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {loading ? (
              [...Array(4)].map((_, i) => (
                <div key={i} className="h-48 bg-white/60 rounded-[2rem] animate-pulse border border-white/40 shadow-sm" />
              ))
            ) : filteredReviews.length === 0 ? (
              <div className="md:col-span-2 p-20 text-center bg-white/60 backdrop-blur-md rounded-[2.5rem] border border-white/40">
                <Star className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No reviews found matching your search</p>
              </div>
            ) : (
              filteredReviews.map((r) => (
                <motion.div 
                  key={r.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="group bg-white/70 backdrop-blur-md p-6 rounded-[2rem] border border-white/40 shadow-sm hover:shadow-xl hover:shadow-slate-900/5 transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 font-black text-xs border border-slate-200">
                          {r.fullname?.charAt(0) || 'U'}
                        </div>
                        <div>
                          <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest">{r.fullname}</h4>
                          <div className="flex items-center gap-1 mt-0.5">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} size={10} className={i < r.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'} />
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-1.5 text-slate-400">
                          <Calendar size={12} />
                          <span className="text-[9px] font-black uppercase tracking-widest">{new Date(r.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mb-6">
                      <div className="flex items-center gap-2 mb-2">
                        <Building size={12} className="text-blue-500" />
                        <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest truncate max-w-[200px]">{r.property_title}</span>
                      </div>
                      <p className="text-sm text-slate-600 font-medium leading-relaxed italic">"{r.comment}"</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-end pt-4 border-t border-slate-100">
                    <button 
                      onClick={() => handleDelete(r.id)}
                      disabled={processingId === r.id}
                      className="flex items-center gap-2 px-4 py-2 text-rose-600 hover:bg-rose-50 rounded-xl text-[10px] font-black uppercase tracking-widest transition disabled:opacity-50"
                    >
                      {processingId === r.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                      Delete Review
                    </button>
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

export default AdminReviews

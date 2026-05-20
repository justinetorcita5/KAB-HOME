import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { motion } from 'framer-motion'
import { 
  Mail, 
  Phone, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  Reply, 
  AlertCircle,
  ExternalLink,
  User,
  Menu
} from 'lucide-react'
import DashboardSidebar from '../components/DashboardSidebar'

const Inquiries = () => {
  const [inquiries, setInquiries] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [message, setMessage] = useState(null)

  const decodeHTMLEntities = (text) => {
    if (!text) return '';
    const txt = document.createElement('textarea');
    txt.innerHTML = text;
    return txt.value;
  };

  const fetchInquiries = useCallback(async () => {
    setLoading(true)
    try {
      const response = await axios.get(`/api/get-my-inquiries.php?status=${statusFilter}`)
      if (response.data.success) {
        setInquiries(response.data.inquiries)
      }
    } catch (error) {
      console.error('Error fetching inquiries:', error)
    } finally {
      setLoading(false)
    }
  }, [statusFilter])

  useEffect(() => {
    fetchInquiries()
  }, [fetchInquiries])

  const handleAction = async (inquiryId, action) => {
    try {
      const response = await axios.post('/api/manage-inquiry-action.php', {
        inquiry_id: inquiryId,
        action: action
      })

      if (response.data.success) {
        setMessage({ type: 'success', text: response.data.message })
        fetchInquiries()
        setTimeout(() => setMessage(null), 3000)
      }
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.error || 'Action failed' })
      setTimeout(() => setMessage(null), 3000)
    }
  }

  const getStatusBadge = (status) => {
    const styles = {
      new: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
      read: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
      replied: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
    }
    return (
      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${styles[status] || styles.read}`}>
        {status}
      </span>
    )
  }

  const timeAgo = (dateString) => {
    const now = new Date()
    const past = new Date(dateString)
    const diffInMs = now - past
    const diffInMins = Math.floor(diffInMs / (1000 * 60))
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60))
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24))

    if (diffInMins < 60) return `${diffInMins}m ago`
    if (diffInHours < 24) return `${diffInHours}h ago`
    return `${diffInDays}d ago`
  }

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-hidden font-sans">
      <DashboardSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      
      <div className="flex-1 flex flex-col min-w-0 lg:ml-72 overflow-y-auto h-screen relative">
        {/* Background Watermark */}
        <div className="absolute inset-0 z-0 pointer-events-none flex items-center justify-center opacity-[0.03]">
          <img src="/assets/Capstone_logo.png" className="w-[900px] h-auto grayscale" alt="" />
        </div>

        {/* Header Bar */}
        <header className="sticky top-0 z-30 h-20 bg-white border-b border-gray-100 flex items-center justify-between px-8">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-400 hover:text-blue-600 transition"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Property Inquiries</h1>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                {inquiries.length} total messages
              </p>
            </div>
          </div>
        </header>

        <main className="p-8 max-w-5xl w-full mx-auto relative z-10">
          {message && (
            <div className={`mb-6 p-4 rounded-2xl border flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-300 ${
              message.type === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' : 'bg-rose-50 border-rose-100 text-rose-600'
            }`}>
              {message.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
              <span className="text-sm font-black uppercase tracking-wider">{message.text}</span>
            </div>
          )}

          <div className="mb-10">
            <h2 className="text-3xl font-black text-slate-800 mb-1">Inquiries</h2>
            <p className="text-sm text-slate-400 font-medium">Messages from potential tenants.</p>
          </div>

          {/* Filters */}
          <div className="flex gap-3 mb-12 overflow-x-auto pb-2 no-scrollbar">
            {['', 'new', 'read', 'replied'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-6 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-[0.2em] transition-all whitespace-nowrap shadow-sm border ${
                  statusFilter === status 
                    ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-200' 
                    : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200 hover:text-slate-600'
                }`}
              >
                {status || 'All'}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="space-y-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-40 bg-white/60 backdrop-blur-sm rounded-[2rem] animate-pulse border border-white/40 shadow-sm" />
              ))}
            </div>
          ) : inquiries.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/60 backdrop-blur-md rounded-[2.5rem] border border-white/40 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden min-h-[400px] flex items-center justify-center text-center p-12"
            >
              <div className="max-w-xs mx-auto">
                <div className="w-20 h-20 bg-blue-50/50 rounded-full flex items-center justify-center mx-auto mb-6 ring-8 ring-blue-50/20">
                  <Mail className="w-8 h-8 text-blue-200" />
                </div>
                <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight mb-2">No inquiries yet</h3>
                <p className="text-sm text-slate-400 font-medium">When tenants contact you, their messages will appear here.</p>
              </div>
            </motion.div>
          ) : (
            <div className="space-y-6">
              {inquiries.map((inq, idx) => (
                <motion.div 
                  key={inq.id} 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className={`group bg-white/70 backdrop-blur-md rounded-[2rem] border transition-all duration-300 shadow-sm p-8 ${
                    inq.status === 'new' 
                      ? 'border-blue-200 ring-4 ring-blue-50/50' 
                      : 'border-slate-100 hover:shadow-md'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-6">
                    <div className="flex items-start gap-5">
                      <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 border border-slate-100 flex-shrink-0 shadow-sm">
                        <User className="w-7 h-7" />
                      </div>
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-black text-slate-800 text-xl tracking-tight">{inq.name}</h3>
                          {getStatusBadge(inq.status)}
                        </div>
                        <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-400 font-bold uppercase tracking-widest">
                          <a href={`mailto:${inq.email}`} className="flex items-center gap-2 hover:text-blue-600 transition">
                            <Mail className="w-4 h-4 text-blue-500" />
                            {inq.email}
                          </a>
                          {inq.phone && (
                            <span className="flex items-center gap-2">
                              <Phone className="w-4 h-4 text-emerald-500" />
                              {inq.phone}
                            </span>
                          )}
                          {inq.move_in_date && (
                            <span className="flex items-center gap-2">
                              <Calendar className="w-4 h-4 text-amber-500" />
                              Move-in: {new Date(inq.move_in_date).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col md:items-end gap-1">
                      <div className="flex items-center gap-2 text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] bg-slate-50 px-3 py-1.5 rounded-lg">
                        <Clock className="w-3.5 h-3.5" />
                        {timeAgo(inq.created_at)}
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50/50 rounded-[1.5rem] p-6 mb-6 border border-slate-100/50">
                    <p className="text-sm text-slate-600 leading-relaxed font-medium whitespace-pre-wrap">
                      {decodeHTMLEntities(inq.message)}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-6 border-t border-slate-100/50">
                    <div className="flex items-center gap-3 text-[11px] font-black text-slate-400 uppercase tracking-widest">
                      <span>Regarding:</span>
                      <Link to={`/listing/${inq.listing_id}`} className="text-blue-600 hover:text-blue-700 flex items-center gap-2 transition bg-blue-50 px-4 py-2 rounded-full group/link">
                        {decodeHTMLEntities(inq.listing_title)}
                        <ExternalLink className="w-3.5 h-3.5 group-hover/link:translate-x-0.5 transition-transform" />
                      </Link>
                    </div>
                    
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                      {inq.status === 'new' && (
                        <button 
                          onClick={() => handleAction(inq.id, 'read')}
                          className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-widest bg-white text-slate-600 hover:bg-slate-50 transition border border-slate-200 shadow-sm"
                        >
                          Mark as Read
                        </button>
                      )}
                      {inq.status !== 'replied' && (
                        <button 
                          onClick={() => handleAction(inq.id, 'replied')}
                          className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-widest bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-100 transition shadow-sm"
                        >
                          Mark Replied
                        </button>
                      )}
                      <a 
                        href={`mailto:${inq.email}?subject=Re: ${encodeURIComponent(inq.listing_title)}`}
                        className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-8 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-widest bg-blue-600 text-white hover:bg-blue-700 transition shadow-lg shadow-blue-200"
                      >
                        <Reply className="w-4 h-4" />
                        Reply
                      </a>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default Inquiries

import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { motion } from 'framer-motion'
import { 
  Plus, 
  Filter, 
  Eye, 
  Edit2, 
  Archive, 
  Trash2, 
  RotateCcw,
  Home,
  MapPin,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Clock,
  XCircle,
  Package,
  Building
} from 'lucide-react'
import DashboardSidebar from '../components/DashboardSidebar'

const ManageListings = () => {
  const [listings, setListings] = useState([])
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

  const fetchListings = useCallback(async () => {
    setLoading(true)
    try {
      const response = await axios.get(`/api/get-my-listings.php?status=${statusFilter}`)
      if (response.data.success) {
        setListings(response.data.listings)
      }
    } catch (error) {
      console.error('Error fetching listings:', error)
    } finally {
      setLoading(false)
    }
  }, [statusFilter])

  useEffect(() => {
    fetchListings()
  }, [fetchListings])

  const handleAction = async (listingId, action) => {
    if ((action === 'delete' || action === 'archive') && !confirm(`Are you sure you want to ${action} this listing?`)) {
      return
    }

    try {
      const response = await axios.post('/api/manage-listing-action.php', {
        listing_id: listingId,
        action: action
      })

      if (response.data.success) {
        setMessage({ type: 'success', text: response.data.message })
        fetchListings()
        setTimeout(() => setMessage(null), 3000)
      }
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.error || 'Action failed' })
      setTimeout(() => setMessage(null), 3000)
    }
  }

  const getStatusBadge = (status) => {
    const styles = {
      approved: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
      pending: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
      rejected: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
      archived: 'bg-slate-500/10 text-slate-500 border-slate-500/20'
    }
    const icons = {
      approved: <CheckCircle2 className="w-3 h-3" />,
      pending: <Clock className="w-3 h-3" />,
      rejected: <XCircle className="w-3 h-3" />,
      archived: <Package className="w-3 h-3" />
    }
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${styles[status] || styles.pending}`}>
        {icons[status] || icons.pending}
        {status}
      </span>
    )
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      maximumFractionDigits: 0
    }).format(price)
  }

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-hidden font-sans text-slate-900">
      <DashboardSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      
      <div className="flex-1 flex flex-col min-w-0 lg:ml-72 overflow-y-auto h-screen relative">
        {/* Background Watermark */}
        <div className="absolute inset-0 z-0 pointer-events-none flex items-center justify-center opacity-[0.1]">
          <img src="/assets/Capstone_logo.png" className="w-[900px] h-auto grayscale" alt="" />
        </div>

        {/* Header Bar */}
        <header className="sticky top-0 z-30 h-20 bg-white border-b border-gray-100 flex items-center justify-between px-8">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-400 hover:text-blue-600 transition"
            >
              <Filter className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Manage Listings</h1>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                {listings.length} listings
              </p>
            </div>
          </div>

          <Link 
            to="/dashboard/add-listing"
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl font-black text-[11px] uppercase tracking-widest transition-all shadow-xl shadow-blue-200 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Add New</span>
          </Link>
        </header>

        <main className="p-8 max-w-7xl mx-auto w-full relative z-10">
          {message && (
            <div className={`mb-6 p-4 rounded-2xl border flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-300 ${
              message.type === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' : 'bg-rose-50 border-rose-100 text-rose-600'
            }`}>
              {message.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
              <span className="text-sm font-black uppercase tracking-wider">{message.text}</span>
            </div>
          )}

          {/* Filters */}
          <div className="flex gap-3 mb-12 overflow-x-auto pb-2 no-scrollbar">
            {[
              { id: '', label: 'All' },
              { id: 'approved', label: 'Approved' },
              { id: 'pending', label: 'Pending' },
              { id: 'rejected', label: 'Rejected' },
              { id: 'archived', label: 'Archived' }
            ].map((filter) => (
              <button
                key={filter.id}
                onClick={() => setStatusFilter(filter.id)}
                className={`px-6 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-[0.2em] transition-all whitespace-nowrap shadow-sm border ${
                  statusFilter === filter.id 
                    ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-200' 
                    : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200 hover:text-slate-600'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="space-y-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-32 bg-white/60 backdrop-blur-sm rounded-[2rem] animate-pulse border border-white/40 shadow-sm" />
              ))}
            </div>
          ) : listings.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/60 backdrop-blur-md rounded-[3rem] border border-white/40 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden min-h-[450px] flex items-center justify-center text-center p-12 relative"
            >
              {/* Card Watermark */}
              <div className="absolute inset-0 z-0 pointer-events-none flex items-center justify-center opacity-[0.05]">
                <img src="/assets/Capstone_logo.png" className="w-[600px] h-auto" alt="" />
              </div>

              <div className="max-w-xs mx-auto relative z-10">
                <div className="w-24 h-24 bg-blue-50/50 rounded-full flex items-center justify-center mx-auto mb-8 ring-8 ring-blue-50/20">
                  <Building className="w-10 h-10 text-blue-200" />
                </div>
                <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight mb-3">No listings found</h3>
                <p className="text-sm text-slate-400 font-medium mb-10 leading-relaxed">You haven't added any properties yet. Start your journey by adding your first listing.</p>
                <Link to="/dashboard/add-listing" className="inline-flex items-center gap-3 bg-blue-600 hover:bg-blue-700 text-white font-black px-12 py-4 rounded-2xl shadow-xl shadow-blue-200 transition-all hover:-translate-y-1 active:scale-95 uppercase tracking-widest text-[11px]">
                  Add Your First Listing
                </Link>
              </div>
            </motion.div>
          ) : (
            <div className="space-y-6">
              {/* Table for Desktop */}
              <div className="hidden md:block bg-white/60 backdrop-blur-md rounded-[2.5rem] border border-white/40 overflow-hidden shadow-sm">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-100">
                      <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Property</th>
                      <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Price & Details</th>
                      <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Performance</th>
                      <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Status</th>
                      <th className="px-8 py-6 text-right text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/50">
                    {listings.map((listing) => (
                      <tr key={listing.id} className="hover:bg-blue-50/[0.3] transition-colors group">
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-5">
                            <div className="w-20 h-14 rounded-2xl bg-slate-100 overflow-hidden flex-shrink-0 border-2 border-white shadow-md">
                              <img 
                                src={listing.primary_image ? `/assets/uploads/${listing.primary_image.split('/').pop()}` : 'https://placehold.co/100x75/e2e8f0/94a3b8?text=No+Img'} 
                                alt="" 
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                onError={(e) => e.target.src = 'https://placehold.co/100x75/e2e8f0/94a3b8?text=No+Img'}
                              />
                            </div>
                            <div>
                              <div className="font-black text-slate-800 line-clamp-1 text-[15px] group-hover:text-blue-600 transition-colors">
                                {decodeHTMLEntities(listing.title)}
                              </div>
                              <div className="flex items-center gap-2 text-slate-400 text-[11px] font-bold uppercase tracking-widest mt-1">
                                <MapPin className="w-3.5 h-3.5 text-rose-500" />
                                <span>{listing.barangay}</span>
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <div className="font-black text-blue-600 text-[15px]">
                            {formatPrice(listing.price_min)}
                          </div>
                          <div className="text-[10px] text-slate-400 mt-1 font-black uppercase tracking-widest">
                            {listing.available_slots} slots left
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-2 text-slate-700 text-xs font-black uppercase tracking-widest">
                            <TrendingUp className="w-4 h-4 text-emerald-500" />
                            {listing.views} views
                          </div>
                          <div className="text-[10px] text-slate-400 mt-1 font-bold uppercase tracking-widest">
                            {new Date(listing.created_at).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          {getStatusBadge(listing.status)}
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex items-center justify-end gap-2">
                            <Link 
                              to={`/listing/${listing.id}`}
                              className="p-3 rounded-xl text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all shadow-sm border border-transparent hover:border-blue-100"
                              title="View"
                            >
                              <Eye className="w-4.5 h-4.5" />
                            </Link>
                            <Link 
                              to={`/dashboard/edit-listing/${listing.id}`}
                              className="p-3 rounded-xl text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-all shadow-sm border border-transparent hover:border-emerald-100"
                              title="Edit"
                            >
                              <Edit2 className="w-4.5 h-4.5" />
                            </Link>
                            {listing.status !== 'archived' ? (
                              <button 
                                onClick={() => handleAction(listing.id, 'archive')}
                                className="p-3 rounded-xl text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition-all shadow-sm border border-transparent hover:border-amber-100"
                                title="Archive"
                              >
                                <Archive className="w-4.5 h-4.5" />
                              </button>
                            ) : (
                              <button 
                                onClick={() => handleAction(listing.id, 'restore')}
                                className="p-3 rounded-xl text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all shadow-sm border border-transparent hover:border-indigo-100"
                                title="Restore"
                              >
                                <RotateCcw className="w-4.5 h-4.5" />
                              </button>
                            )}
                            <button 
                              onClick={() => handleAction(listing.id, 'delete')}
                              className="p-3 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all shadow-sm border border-transparent hover:border-rose-100"
                              title="Delete"
                            >
                              <Trash2 className="w-4.5 h-4.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile List View */}
              <div className="md:hidden space-y-4">
                {listings.map((listing) => (
                  <div key={listing.id} className="bg-white/70 backdrop-blur-md rounded-[2rem] border border-white/40 p-6 shadow-sm">
                    <div className="flex gap-4 mb-6">
                      <div className="w-20 h-16 rounded-xl overflow-hidden border-2 border-white shadow-md flex-shrink-0">
                        <img 
                          src={listing.primary_image ? `/assets/uploads/${listing.primary_image.split('/').pop()}` : 'https://placehold.co/100x75/e2e8f0/94a3b8?text=No+Img'} 
                          alt="" 
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-black text-slate-800 text-base line-clamp-1 leading-tight">{decodeHTMLEntities(listing.title)}</div>
                        <div className="flex items-center gap-1.5 text-slate-400 text-[10px] mt-1.5 uppercase tracking-widest font-black">
                          <MapPin className="w-3 h-3 text-rose-500" />
                          {listing.barangay}
                        </div>
                        <div className="mt-3 flex items-center justify-between">
                          <div className="font-black text-blue-600 text-sm">
                            {formatPrice(listing.price_min)}
                          </div>
                          {getStatusBadge(listing.status)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-5 border-t border-slate-100/50">
                      <div className="flex items-center gap-4">
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                          <Eye className="w-3.5 h-3.5" /> {listing.views}
                        </div>
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                          <Home className="w-3.5 h-3.5" /> {listing.available_slots}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Link to={`/listing/${listing.id}`} className="p-2.5 rounded-xl bg-blue-50 text-blue-600 border border-blue-100"><Eye className="w-4 h-4" /></Link>
                        <Link to={`/dashboard/edit-listing/${listing.id}`} className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100"><Edit2 className="w-4 h-4" /></Link>
                        <button onClick={() => handleAction(listing.id, 'delete')} className="p-2.5 rounded-xl bg-rose-50 text-rose-600 border border-rose-100"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default ManageListings

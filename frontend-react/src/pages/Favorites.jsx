import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { motion } from 'framer-motion'
import { 
  Heart, 
  MapPin, 
  Eye, 
  ChevronRight,
  Star,
  Menu,
  Search
} from 'lucide-react'
import DashboardSidebar from '../components/DashboardSidebar'

const Favorites = () => {
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(true)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  const fetchFavorites = async () => {
    setLoading(true)
    try {
      const response = await axios.get('/api/get-favorites.php')
      if (response.data.success) {
        setFavorites(response.data.favorites)
      }
    } catch (error) {
      console.error('Error fetching favorites:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchFavorites()
  }, [])

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      maximumFractionDigits: 0
    }).format(price)
  }

  const getTypeStyle = (type) => {
    const styles = {
      boarding_house: 'bg-blue-50 text-blue-600 border-blue-100',
      apartment: 'bg-rose-50 text-rose-600 border-rose-100',
      bedspace: 'bg-emerald-50 text-emerald-600 border-emerald-100'
    }
    return styles[type] || 'bg-slate-50 text-slate-600 border-slate-100'
  }

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-hidden font-sans text-slate-900">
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
              <h1 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Saved Properties</h1>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                {favorites.length} properties saved
              </p>
            </div>
          </div>
        </header>

        <main className="p-8 max-w-7xl mx-auto w-full relative z-10">
          <div className="mb-10">
            <h2 className="text-3xl font-black text-slate-800 mb-1">Saved Properties</h2>
            <p className="text-sm text-slate-400 font-medium">Your collection of potential homes.</p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-80 bg-white/60 backdrop-blur-sm rounded-[2rem] animate-pulse border border-white/40 shadow-sm" />
              ))}
            </div>
          ) : favorites.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/60 backdrop-blur-md rounded-[2.5rem] border border-white/40 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden min-h-[450px] flex items-center justify-center text-center p-12"
            >
              <div className="max-w-xs mx-auto">
                <div className="w-20 h-20 bg-blue-50/50 rounded-full flex items-center justify-center mx-auto mb-8 ring-8 ring-blue-50/20">
                  <Heart className="w-8 h-8 text-blue-200 fill-blue-200/20" />
                </div>
                <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight mb-2">No saved properties yet</h3>
                <p className="text-sm text-slate-400 font-medium mb-10 leading-relaxed">Browse listings and click the heart icon to save them to your collection.</p>
                <Link to="/listings" className="inline-flex items-center gap-3 bg-blue-600 hover:bg-blue-700 text-white font-black px-10 py-4 rounded-[1.5rem] shadow-xl shadow-blue-200 transition-all hover:-translate-y-1 active:scale-95 uppercase tracking-widest text-sm">
                  <Search className="w-4 h-4" />
                  Browse Listings
                </Link>
              </div>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {favorites.map((listing, idx) => (
                <motion.div
                  key={listing.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <Link 
                    to={`/listing/${listing.id}`}
                    className="group bg-white/70 backdrop-blur-md rounded-[2.5rem] border border-white/40 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col h-full"
                  >
                    <div className="relative h-56 overflow-hidden">
                      <img 
                        src={listing.primary_image ? `/assets/uploads/${listing.primary_image.split('/').pop()}` : 'https://placehold.co/400x250/e2e8f0/94a3b8?text=No+Image'} 
                        alt={listing.title} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        onError={(e) => e.target.src = 'https://placehold.co/400x250/e2e8f0/94a3b8?text=No+Image'}
                      />
                      <div className="absolute top-5 left-5">
                        <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.15em] border backdrop-blur-md shadow-sm ${getTypeStyle(listing.type)}`}>
                          {listing.type?.replace('_', ' ')}
                        </span>
                      </div>
                      {listing.is_featured && (
                        <div className="absolute top-5 right-5">
                          <span className="bg-amber-400 text-amber-900 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.15em] flex items-center gap-1.5 shadow-lg shadow-amber-400/20">
                            <Star className="w-3.5 h-3.5 fill-amber-900" />
                            Featured
                          </span>
                        </div>
                      )}
                      <div className="absolute bottom-5 right-5">
                         <div className="bg-blue-600 p-2.5 rounded-2xl shadow-xl text-white group-hover:translate-x-1 transition-transform">
                            <ChevronRight className="w-5 h-5" />
                         </div>
                      </div>
                    </div>
                    
                    <div className="p-7 flex-1 flex flex-col">
                      <h3 className="font-black text-slate-800 text-xl mb-2 line-clamp-1 group-hover:text-blue-600 transition-colors leading-tight">
                        {listing.title}
                      </h3>
                      <div className="flex items-center gap-2 text-slate-400 text-sm font-bold mb-6">
                        <MapPin className="w-4 h-4 text-rose-500" />
                        {listing.barangay}
                      </div>
                      
                      <div className="mt-auto pt-6 border-t border-slate-100 flex items-center justify-between">
                        <div className="font-black text-blue-600 text-2xl">
                          {formatPrice(listing.price_min)}
                          <span className="text-[11px] font-black text-slate-300 ml-1 uppercase tracking-widest">/mo</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-300 text-xs font-black uppercase tracking-widest">
                          <Eye className="w-4 h-4" />
                          {listing.views}
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default Favorites

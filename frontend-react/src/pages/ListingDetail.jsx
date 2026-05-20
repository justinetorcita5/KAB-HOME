import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { MapPin, Star, ChevronRight, Heart, Share2, Info, CheckCircle2, Navigation, ExternalLink, MessageCircle, Phone, AlertCircle } from 'lucide-react'
import axios from 'axios'

import { useAuth } from '../hooks/useAuth'

const ListingDetail = () => {
  const { id } = useParams()
  const { user } = useAuth()
  const [listing, setListing] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeImage, setActiveImage] = useState(0)

  const decodeHTMLEntities = (text) => {
    if (!text) return '';
    const txt = document.createElement('textarea');
    txt.innerHTML = text;
    return txt.value;
  };

  useEffect(() => {
    const fetchListing = async () => {
      setLoading(true)
      try {
        const response = await axios.get(`/api/get-listing-detail.php?id=${id}`)
        if (response.data.success) {
          setListing(response.data.listing)
          setError(null)
        } else {
          setError(response.data.message || 'Listing not found')
        }
      } catch (err) {
        console.error('Error fetching listing:', err)
        setError('Failed to load listing details')
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      fetchListing()
    }
  }, [id])

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-20">
        <div className="w-12 h-12 border-4 border-blue-600/10 border-t-blue-600 rounded-full animate-spin mb-4"></div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Loading property details...</p>
      </div>
    )
  }

  if (error || !listing) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-20">
        <div className="bg-white/60 backdrop-blur-md rounded-[2.5rem] border border-white/40 p-12 shadow-sm text-center max-w-md">
          <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-6 ring-8 ring-rose-50/30">
            <AlertCircle className="w-10 h-10 text-rose-500" />
          </div>
          <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight mb-4">{error || 'Listing not found'}</h2>
          <p className="text-slate-500 font-medium mb-8">The property you're looking for might have been removed or is currently unavailable.</p>
          <Link 
            to="/listings" 
            className="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white font-black px-10 py-4 rounded-2xl text-xs uppercase tracking-widest transition-all shadow-xl shadow-blue-200 active:scale-95"
          >
            Back to Listings
          </Link>
        </div>
      </div>
    )
  }

  // Helper to get full image URL
  const getImageUrl = (path) => {
    if (!path) return 'https://placehold.co/800x500/e2e8f0/94a3b8?text=No+Image'
    if (path.startsWith('http')) return path
    return `/assets/uploads/${path.split('/').pop()}`
  }

  const images = listing.images && listing.images.length > 0 ? listing.images : ['kabhome.png']

  return (
    <div className="min-h-screen bg-slate-50 py-20 px-4 md:px-8 relative overflow-hidden">
      {/* Background Watermark */}
      <div className="absolute inset-0 z-0 pointer-events-none flex items-center justify-center opacity-[0.1]">
        <img src="/assets/Capstone_logo.png" className="w-[1000px] h-auto grayscale" alt="" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="flex flex-col xl:flex-row gap-12">
          {/* LEFT: Content */}
          <div className="flex-1 min-w-0">
            {/* Image Gallery */}
            <div className="bg-white/60 backdrop-blur-md rounded-[2.5rem] border border-white/40 shadow-sm overflow-hidden mb-8 p-4">
              <div className="relative h-[500px] rounded-[2rem] overflow-hidden shadow-inner">
                <img 
                  src={getImageUrl(images[activeImage])} 
                  alt={listing.title} 
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-6 left-6 flex flex-col gap-2.5">
                  <span className="bg-blue-600/90 backdrop-blur-md text-white text-[10px] font-black rounded-full px-4 py-1.5 uppercase tracking-widest border border-white/20 shadow-lg">
                    {listing.type.replace('_', ' ')}
                  </span>
                  {listing.is_featured == 1 && <span className="bg-amber-400/90 backdrop-blur-md text-amber-900 text-[10px] font-black rounded-full px-4 py-1.5 uppercase tracking-widest border border-white/20 shadow-lg flex items-center gap-1.5"><Star className="w-3 h-3 fill-current" /> Featured</span>}
                </div>
                <div className="absolute top-6 right-6 flex gap-3">
                  <button className="w-12 h-12 rounded-2xl bg-white/90 backdrop-blur-md flex items-center justify-center shadow-xl hover:bg-white transition-all text-slate-400 hover:text-rose-500 border border-white active:scale-90">
                    <Heart className="w-5 h-5" />
                  </button>
                  <button className="w-12 h-12 rounded-2xl bg-white/90 backdrop-blur-md flex items-center justify-center shadow-xl hover:bg-white transition-all text-slate-400 hover:text-blue-600 border border-white active:scale-90">
                    <Share2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
              {images.length > 1 && (
                <div className="flex gap-4 p-4 mt-2 overflow-x-auto no-scrollbar">
                  {images.map((img, i) => (
                    <img 
                      key={i}
                      src={getImageUrl(img)} 
                      onClick={() => setActiveImage(i)}
                      className={`w-24 h-20 object-cover rounded-2xl cursor-pointer transition-all duration-300 ${activeImage === i ? 'ring-4 ring-blue-500 scale-95 shadow-lg' : 'hover:opacity-80 hover:scale-105 opacity-60'}`}
                      alt={`Thumbnail ${i + 1}`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Title + Stats */}
            <div className="bg-white/60 backdrop-blur-md rounded-[2.5rem] border border-white/40 p-8 md:p-10 shadow-sm mb-8">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-8 mb-10 pb-10 border-b border-slate-100/50">
                <div className="flex-1">
                  <h1 className="text-4xl font-black text-slate-800 mb-4 tracking-tight leading-tight">{decodeHTMLEntities(listing.title)}</h1>
                  <div className="flex flex-wrap items-center gap-6 text-[11px] font-black uppercase tracking-widest text-slate-400">
                    <span className="flex items-center gap-2"><MapPin className="w-4 h-4 text-rose-500" /> {listing.address}</span>
                    <span className="flex items-center gap-2"><Info className="w-4 h-4 text-blue-500" /> {listing.views.toLocaleString()} VIEWS</span>
                  </div>
                </div>
                <div className="md:text-right flex flex-col items-start md:items-end">
                  <div className="text-4xl font-black text-blue-600 tracking-tight leading-none mb-3">
                    ₱{listing.price_min.toLocaleString()} - ₱{listing.price_max.toLocaleString()}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`w-4 h-4 ${i < Math.floor(listing.avg_rating) ? 'text-amber-400 fill-current' : 'text-slate-200'}`} />
                      ))}
                    </div>
                    <span className="text-sm font-black text-slate-800">{listing.avg_rating} <span className="text-slate-400 font-medium ml-1">({listing.review_count} reviews)</span></span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
                {[
                  { label: 'Available Slots', value: listing.available_slots, icon: <CheckCircle2 className="w-4 h-4" /> },
                  { label: 'Gender', value: listing.gender_preference, icon: <Info className="w-4 h-4" /> },
                  { label: 'Type', value: listing.type.replace('_', ' '), icon: <Star className="w-4 h-4" /> },
                  { label: 'Listed', value: '5 Days Ago', icon: <Info className="w-4 h-4" /> }
                ].map((stat, i) => (
                  <div key={i} className="bg-slate-50/50 rounded-[1.5rem] p-5 border border-slate-100 flex flex-col items-center text-center group hover:bg-blue-50/50 transition-all">
                    <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-blue-500 shadow-sm mb-3 group-hover:scale-110 transition-transform">
                      {stat.icon}
                    </div>
                    <div className="text-lg font-black text-slate-800 uppercase tracking-tight">{stat.value}</div>
                    <div className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">{stat.label}</div>
                  </div>
                ))}
              </div>

              <div className="mb-12">
                <h3 className="text-xl font-black text-slate-800 mb-5 uppercase tracking-tight flex items-center gap-3">
                  <div className="w-1.5 h-6 bg-blue-600 rounded-full"></div>
                  About this Property
                </h3>
                <p className="text-slate-600 text-base leading-relaxed font-medium bg-slate-50/50 rounded-[2rem] p-8 border border-slate-100/50 whitespace-pre-line">
                  {decodeHTMLEntities(listing.description)}
                </p>
              </div>

              <div>
                <h3 className="text-xl font-black text-slate-800 mb-6 uppercase tracking-tight flex items-center gap-3">
                  <div className="w-1.5 h-6 bg-emerald-500 rounded-full"></div>
                  Premium Amenities
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {listing.amenities.map(a => (
                    <div key={a} className="flex items-center gap-4 bg-white rounded-2xl px-6 py-4 border border-slate-100 shadow-sm hover:shadow-md hover:border-blue-100 transition-all group">
                      <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                      <span className="text-[11px] font-black text-slate-700 uppercase tracking-widest capitalize">{a}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Sidebar */}
          <div className="w-full xl:w-96 flex-shrink-0">
            <div className="sticky top-28 space-y-8">
              {/* Landlord Card */}
              <div className="bg-white/60 backdrop-blur-md rounded-[2.5rem] border border-white/40 p-8 shadow-sm">
                <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em] mb-8 text-center">Managed by</h3>
                <div className="flex flex-col items-center text-center mb-10">
                  <div className="relative mb-4">
                    <div className="w-24 h-24 rounded-[2.5rem] bg-gradient-to-br from-blue-600 to-indigo-700 border-4 border-white shadow-xl flex items-center justify-center text-white font-black text-3xl">
                      {listing.landlord_name?.substring(0, 2).toUpperCase() || 'LL'}
                    </div>
                    {listing.landlord_verified == 1 && (
                      <div className="absolute -bottom-1 -right-1 bg-white p-1.5 rounded-2xl shadow-lg border border-slate-50">
                        <CheckCircle2 className="w-6 h-6 text-blue-600 fill-current" />
                      </div>
                    )}
                  </div>
                  <div>
                    <h4 className="text-xl font-black text-slate-800 tracking-tight">{listing.landlord_name}</h4>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1.5">Elite Landlord • Joined 2024</p>
                  </div>
                </div>

                <div className="space-y-4">
                  {user?.role !== 'admin' && (
                    <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-4.5 rounded-2xl transition-all flex items-center justify-center gap-3 shadow-xl shadow-blue-200 active:scale-95 text-xs uppercase tracking-widest">
                      <MessageCircle className="w-5 h-5" /> SEND INQUIRY
                    </button>
                  )}
                  <button className="w-full bg-white border border-slate-100 text-slate-700 hover:bg-slate-50 font-black py-4.5 rounded-2xl transition-all flex items-center justify-center gap-3 shadow-sm active:scale-95 text-xs uppercase tracking-widest">
                    <Phone className="w-5 h-5 text-emerald-500" /> {listing.landlord_phone}
                  </button>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-125 transition-transform duration-700">
                  <Navigation className="w-24 h-24" />
                </div>
                <h3 className="text-sm font-black uppercase tracking-[0.2em] mb-8 relative z-10">Location Hub</h3>
                <div className="space-y-4 relative z-10">
                  <button className="w-full bg-white/10 hover:bg-white/20 text-white font-black py-4.5 rounded-2xl transition-all flex items-center justify-center gap-3 backdrop-blur-md border border-white/10 active:scale-95 text-xs uppercase tracking-widest">
                    <Navigation className="w-5 h-5 text-emerald-400" /> GET DIRECTIONS
                  </button>
                  <button className="w-full bg-white text-slate-900 hover:bg-blue-50 font-black py-4.5 rounded-2xl transition-all flex items-center justify-center gap-3 active:scale-95 text-xs uppercase tracking-widest">
                    <ExternalLink className="w-5 h-5 text-blue-600" /> GOOGLE MAPS
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ListingDetail

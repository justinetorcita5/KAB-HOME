import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { MapPin, Star, ChevronRight, Heart, Share2, Info, CheckCircle2, Navigation, ExternalLink, MessageCircle, Phone } from 'lucide-react'

const ListingDetail = () => {
  const { id } = useParams()
  const [listing, setListing] = useState(null)
  const [activeImage, setActiveImage] = useState(0)

  // Mock data
  useEffect(() => {
    setListing({
      id: id,
      title: 'Modern Boarding House in Poblacion',
      address: '123 Main St, Poblacion, Kabankalan City',
      barangay: 'Poblacion',
      description: 'A beautiful and modern boarding house located in the heart of Kabankalan City. Very close to the city hall and public market. Perfect for students and young professionals.\n\nThe property features clean rooms, 24/7 security, and high-speed internet. Each room comes with a bed, desk, and cabinet.',
      type: 'boarding_house',
      price_min: 1200,
      price_max: 1500,
      available_slots: 2,
      gender_preference: 'any',
      is_featured: true,
      landlord_verified: true,
      avg_rating: 4.5,
      review_count: 12,
      views: 1240,
      created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
      amenities: ['wifi', 'aircon', 'laundry', 'parking', 'cctv'],
      images: [
        '/assets/uploads/kabhome.png',
        '/assets/uploads/kabhome.png',
        '/assets/uploads/kabhome.png'
      ],
      landlord: {
        name: 'John Doe',
        phone: '+63 900 000 0000',
        is_verified: true,
        joined: '2024'
      }
    })
  }, [id])

  if (!listing) return <div className="p-20 text-center">Loading...</div>

  return (
    <div className="min-h-screen bg-slate-50 relative overflow-hidden">
      {/* Background Watermark */}
      <div className="absolute inset-0 z-0 pointer-events-none flex items-center justify-center opacity-[0.03]">
        <img src="/assets/Capstone_logo.png" className="w-[1000px] h-auto grayscale" alt="" />
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12 relative z-10">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-10">
          <Link to="/" className="hover:text-blue-600 transition-colors">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/listings" className="hover:text-blue-600 transition-colors">Properties</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-slate-800 truncate">{listing.title}</span>
        </nav>

        <div className="flex flex-col xl:flex-row gap-10">
          {/* LEFT: Main Content */}
          <div className="flex-1 min-w-0">
            {/* Image Gallery */}
            <div className="bg-white/60 backdrop-blur-md rounded-[2.5rem] border border-white/40 shadow-sm overflow-hidden mb-8 p-4">
              <div className="relative h-[500px] rounded-[2rem] overflow-hidden shadow-inner">
                <img 
                  src={listing.images[activeImage]} 
                  alt={listing.title} 
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-6 left-6 flex flex-col gap-2.5">
                  <span className="bg-blue-600/90 backdrop-blur-md text-white text-[10px] font-black rounded-full px-4 py-1.5 uppercase tracking-widest border border-white/20 shadow-lg">
                    {listing.type.replace('_', ' ')}
                  </span>
                  {listing.is_featured && <span className="bg-amber-400/90 backdrop-blur-md text-amber-900 text-[10px] font-black rounded-full px-4 py-1.5 uppercase tracking-widest border border-white/20 shadow-lg flex items-center gap-1.5"><Star className="w-3 h-3 fill-current" /> Featured</span>}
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
              {listing.images.length > 1 && (
                <div className="flex gap-4 p-4 mt-2 overflow-x-auto no-scrollbar">
                  {listing.images.map((img, i) => (
                    <img 
                      key={i}
                      src={img} 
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
                  <h1 className="text-4xl font-black text-slate-800 mb-4 tracking-tight leading-tight">{listing.title}</h1>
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
                  {listing.description}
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
                      {listing.landlord.name.substring(0, 2).toUpperCase()}
                    </div>
                    {listing.landlord.is_verified && (
                      <div className="absolute -bottom-1 -right-1 bg-white p-1.5 rounded-2xl shadow-lg border border-slate-50">
                        <CheckCircle2 className="w-6 h-6 text-blue-600 fill-current" />
                      </div>
                    )}
                  </div>
                  <div>
                    <h4 className="text-xl font-black text-slate-800 tracking-tight">{listing.landlord.name}</h4>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1.5">Elite Landlord • Joined {listing.landlord.joined}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-4.5 rounded-2xl transition-all flex items-center justify-center gap-3 shadow-xl shadow-blue-200 active:scale-95 text-xs uppercase tracking-widest">
                    <MessageCircle className="w-5 h-5" /> SEND INQUIRY
                  </button>
                  <button className="w-full bg-white border border-slate-100 text-slate-700 hover:bg-slate-50 font-black py-4.5 rounded-2xl transition-all flex items-center justify-center gap-3 shadow-sm active:scale-95 text-xs uppercase tracking-widest">
                    <Phone className="w-5 h-5 text-emerald-500" /> {listing.landlord.phone}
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

import { useState, useEffect } from 'react'
import { Search, MapPin, Star, Home as HomeIcon, Zap, Handshake, ArrowRight, Building, ChevronDown } from 'lucide-react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import ListingCard from '../components/ListingCard'

const Home = () => {
  const [data, setData] = useState({
    stats: { listings: 120, barangays: 32, inquiries: 450 },
    barangays: [
      { id: 1, name: 'Poblacion' },
      { id: 2, name: 'Binicuil' },
      { id: 3, name: 'Talubangi' }
    ],
    featured: [
       { id: 1, title: 'Premium Boarding House', type: 'boarding_house', price_min: 1500, price_max: 2000, available_slots: 3, barangay: 'Poblacion', primary_image: '/assets/uploads/kabhome.png', is_featured: true, is_new: true, landlord_verified: true, avg_rating: 4.8 },
       { id: 2, title: 'Modern Studio Apartment', type: 'apartment', price_min: 4500, price_max: 6000, available_slots: 1, barangay: 'Binicuil', primary_image: '/assets/uploads/kabhome.png', is_featured: true, is_new: false, landlord_verified: true, avg_rating: 4.9 }
     ],
    reviews: [
      { reviewer_name: 'Maria Santos', rating: 5, comment: 'Found a great boarding house near my school. The process was so easy!', listing_title: 'Cozy Room in Poblacion' },
      { reviewer_name: 'James Wilson', rating: 4, comment: 'Direct contact with landlords saved me so much time. Highly recommended!', listing_title: 'Modern Apartment' }
    ]
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const res = await fetch('/api/get-home-data.php')
        const json = await res.json()
        if (json.success) {
          setData({
            stats: json.stats,
            barangays: json.barangays,
            featured: json.featured,
            reviews: json.reviews
          })
        }
      } catch (err) {
        console.warn('Primary fetch failed, trying absolute path...', err)
        try {
          // Fallback to absolute path if proxy fails
          const res = await fetch('http://localhost/kab-home-109-project-final/api/get-home-data.php')
          const json = await res.json()
          if (json.success) {
            setData({
              stats: json.stats,
              barangays: json.barangays,
              featured: json.featured,
              reviews: json.reviews
            })
          }
        } catch (err2) {
          console.error('All fetch attempts failed:', err2)
        }
      } finally {
        setLoading(false)
      }
    }

    fetchHomeData()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="flex flex-col bg-slate-50 relative overflow-hidden">
      {/* Background Watermark */}
      <div className="absolute inset-0 z-0 pointer-events-none flex items-center justify-center opacity-[0.03]">
        <img src="/assets/Capstone_logo.png" className="w-[1200px] h-auto grayscale" alt="" />
      </div>

      {/* HERO SECTION */}
      <section className="relative text-white overflow-hidden min-h-[600px] flex items-center justify-center py-20 relative z-10">
        <div className="absolute top-20 -left-20 w-72 h-72 rounded-full mix-blend-screen filter blur-3xl opacity-10 animate-pulse bg-[radial-gradient(circle,#bf953f_0%,transparent_70%)]"></div>
        <div className="absolute bottom-20 -right-20 w-96 h-96 rounded-full mix-blend-screen filter blur-3xl opacity-8 animate-pulse delay-2000 bg-[radial-gradient(circle,#d4af37_0%,transparent_70%)]"></div>
        
        <div className="relative max-w-7xl mx-auto px-6 flex flex-col items-center text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/60 backdrop-blur-md rounded-[3rem] border border-white/40 p-10 md:p-16 max-w-5xl w-full shadow-sm"
          >
            <div className="inline-flex items-center gap-3 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] rounded-full px-6 py-2.5 mb-8 bg-blue-50 border border-blue-100">
              <MapPin className="w-3.5 h-3.5 text-blue-600" />
              Kabankalan City, Negros Occidental
            </div>
            
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-black leading-tight mb-8 tracking-tight text-slate-800">
              Find Your Perfect <span className="text-blue-600">Home</span> in Kabankalan City
            </h1>
            <p className="text-lg md:text-xl mb-12 max-w-2xl mx-auto text-slate-500 font-medium">
              Browse verified boarding houses, apartments, and bedspaces. 
              Connect directly with landlords. Move in fast.
            </p>

            {/* Search Bar */}
            <form action="/listings" method="GET" className="w-full max-w-4xl mx-auto">
              <div className="bg-white rounded-[2rem] shadow-2xl p-3 flex flex-col lg:flex-row gap-3 border border-slate-100 shadow-blue-200/20">
                <div className="flex-1 relative">
                  <select name="barangay_id" className="w-full h-14 pl-6 pr-10 text-xs font-black uppercase tracking-widest rounded-2xl border-none focus:ring-4 focus:ring-blue-500/10 bg-slate-50 text-slate-700 appearance-none cursor-pointer">
                    <option value="">All Barangays</option>
                    {data.barangays.map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>
                <div className="flex-1 relative">
                  <select name="type" className="w-full h-14 pl-6 pr-10 text-xs font-black uppercase tracking-widest rounded-2xl border-none focus:ring-4 focus:ring-blue-500/10 bg-slate-50 text-slate-700 appearance-none cursor-pointer">
                    <option value="">All Types</option>
                    <option value="boarding_house">Boarding House</option>
                    <option value="apartment">Apartment</option>
                    <option value="bedspace">Bedspace</option>
                  </select>
                  <ChevronDown className="w-4 h-4 absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>
                <div className="flex-1 relative">
                  <select name="price_max" className="w-full h-14 pl-6 pr-10 text-xs font-black uppercase tracking-widest rounded-2xl border-none focus:ring-4 focus:ring-blue-500/10 bg-slate-50 text-slate-700 appearance-none cursor-pointer">
                    <option value="">Any Price</option>
                    <option value="1500">Up to ₱1,500</option>
                    <option value="3000">Up to ₱3,000</option>
                    <option value="5000">Up to ₱5,000</option>
                    <option value="8000">Up to ₱8,000</option>
                  </select>
                  <ChevronDown className="w-4 h-4 absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>
                <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-black rounded-2xl px-10 py-4 flex items-center justify-center gap-3 transition shadow-xl shadow-blue-200 active:scale-95 text-xs uppercase tracking-widest">
                  <Search className="w-4 h-4" />
                  Search
                </button>
              </div>
            </form>

            {/* Quick links */}
            <div className="flex flex-wrap items-center justify-center gap-4 mt-10">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Popular:</span>
              <Link to="/listings?type=boarding_house" className="text-[10px] font-black text-slate-600 hover:text-blue-600 rounded-xl px-4 py-2 transition bg-white border border-slate-100 shadow-sm uppercase tracking-widest">Boarding House</Link>
              <Link to="/listings?barangay_id=1" className="text-[10px] font-black text-slate-600 hover:text-blue-600 rounded-xl px-4 py-2 transition bg-white border border-slate-100 shadow-sm uppercase tracking-widest">Poblacion</Link>
              <Link to="/map" className="text-[10px] font-black text-blue-600 hover:text-white hover:bg-blue-600 rounded-xl px-4 py-2 transition bg-blue-50 border border-blue-100 flex items-center gap-2 uppercase tracking-widest"><MapPin className="w-3.5 h-3.5" /> View Map</Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* STATS BAR */}
      <section className="py-20 relative z-10">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white/60 backdrop-blur-md rounded-[2.5rem] border border-white/40 p-10 text-center shadow-sm hover:shadow-xl transition-all group">
              <div className="w-16 h-16 rounded-[1.5rem] bg-blue-50 flex items-center justify-center text-blue-600 mx-auto mb-6 group-hover:scale-110 transition-transform">
                <Building className="w-8 h-8" />
              </div>
              <div className="text-4xl font-black text-slate-800 mb-2 tracking-tight">{data.stats.listings.toLocaleString()}+</div>
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Active Listings</div>
            </div>
            <div className="bg-white/60 backdrop-blur-md rounded-[2.5rem] border border-white/40 p-10 text-center shadow-sm hover:shadow-xl transition-all group">
              <div className="w-16 h-16 rounded-[1.5rem] bg-rose-50 flex items-center justify-center text-rose-600 mx-auto mb-6 group-hover:scale-110 transition-transform">
                <MapPin className="w-8 h-8" />
              </div>
              <div className="text-4xl font-black text-slate-800 mb-2 tracking-tight">{data.stats.barangays.toLocaleString()}+</div>
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Barangays Covered</div>
            </div>
            <div className="bg-white/60 backdrop-blur-md rounded-[2.5rem] border border-white/40 p-10 text-center shadow-sm hover:shadow-xl transition-all group">
              <div className="w-16 h-16 rounded-[1.5rem] bg-emerald-50 flex items-center justify-center text-emerald-600 mx-auto mb-6 group-hover:scale-110 transition-transform">
                <Handshake className="w-8 h-8" />
              </div>
              <div className="text-4xl font-black text-slate-800 mb-2 tracking-tight">{data.stats.inquiries.toLocaleString()}+</div>
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Success Inquiries</div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-24 bg-white/40 backdrop-blur-md border-y border-white/40 relative z-10">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-black text-slate-800 mb-4 tracking-tight uppercase">How It Works</h2>
          <p className="text-slate-400 font-medium mb-16 max-w-xl mx-auto uppercase tracking-widest text-xs">Simple steps to find your new home</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {[
              { id: '01', title: 'Search & Explore', desc: 'Use our map finder or browse listings by area and price.', icon: <Search className="w-7 h-7" />, color: 'blue' },
              { id: '02', title: 'View Details', desc: 'See photos, amenities, and reviews before you decide.', icon: <HomeIcon className="w-7 h-7" />, color: 'rose' },
              { id: '03', title: 'Connect', desc: 'Contact landlords directly via our premium inquiry system.', icon: <Handshake className="w-7 h-7" />, color: 'emerald' }
            ].map((step, i) => (
              <div key={i} className="relative group">
                <div className="bg-white rounded-[3rem] p-10 shadow-sm border border-slate-100 hover:shadow-2xl transition-all flex flex-col items-center">
                  <div className={`w-16 h-16 rounded-2xl bg-${step.color}-50 flex items-center justify-center text-${step.color}-600 mb-8 shadow-sm group-hover:scale-110 transition-transform`}>
                    {step.icon}
                  </div>
                  <div className="text-4xl font-black text-slate-100 mb-4 group-hover:text-blue-50 transition-colors">{step.id}</div>
                  <h3 className="text-lg font-black text-slate-800 mb-4 uppercase tracking-tight">{step.title}</h3>
                  <p className="text-sm text-slate-400 font-medium leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED LISTINGS */}
      <section className="py-24 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <h2 className="text-4xl font-black text-slate-800 tracking-tight uppercase">Featured Properties</h2>
              <p className="text-slate-400 font-medium mt-2 uppercase tracking-widest text-xs">Handpicked premium stays</p>
            </div>
            <Link to="/listings" className="text-blue-600 hover:text-blue-700 font-black text-xs uppercase tracking-widest flex items-center gap-2 transition group">
              View All Listings <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
            </Link>
          </div>

          {data.featured.length === 0 ? (
            <div className="bg-white/60 backdrop-blur-md rounded-[3rem] p-20 text-center border border-white/40">
              <HomeIcon className="w-16 h-16 mx-auto mb-6 text-slate-200" />
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No premium listings available yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
              {data.featured.map(listing => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-32 bg-slate-800 relative overflow-hidden">
        {/* Background decorative element */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full opacity-[0.05] pointer-events-none">
          <img src="/assets/Capstone_logo.png" className="w-[800px] h-auto grayscale mx-auto" alt="" />
        </div>

        <div className="max-w-7xl mx-auto px-6 text-center relative z-10">
          <h2 className="text-4xl font-black text-white mb-4 tracking-tight uppercase">Member Voices</h2>
          <p className="text-slate-400 mb-20 uppercase tracking-[0.3em] text-[10px] font-black">Trusted by students & professionals</p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {data.reviews.map((review, idx) => (
              <div key={idx} className="bg-white/5 backdrop-blur-xl rounded-[3rem] p-10 text-left border border-white/10 flex flex-col h-full transition-all hover:bg-white/10 group">
                <div className="flex items-center gap-1.5 mb-8">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-4 h-4 ${i < review.rating ? 'text-amber-400 fill-current' : 'text-white/10'}`} />
                  ))}
                </div>
                
                <p className="text-slate-300 leading-relaxed mb-10 text-base font-medium italic flex-grow group-hover:text-white transition-colors">
                  "{review.comment}"
                </p>
                
                <div className="flex items-center gap-5 pt-6 border-t border-white/5">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xs bg-white/10 text-blue-400 border border-white/10 shadow-inner">
                    {review.reviewer_name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="font-black text-white text-base tracking-tight uppercase">{review.reviewer_name}</div>
                    <div className="text-[9px] text-slate-500 font-black mt-1 uppercase tracking-widest">{review.listing_title}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="py-32 relative z-10">
        <div className="max-w-5xl mx-auto px-6">
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[4rem] p-12 md:p-20 text-center text-white shadow-2xl shadow-blue-200 relative overflow-hidden group">
            <div className="absolute inset-0 bg-[url('/assets/Capstone_logo.png')] bg-no-repeat bg-center opacity-[0.05] grayscale group-hover:scale-110 transition-transform duration-1000"></div>
            
            <div className="relative z-10">
              <div className="flex justify-center mb-10">
                <div className="w-20 h-20 bg-white/20 backdrop-blur-md rounded-[2rem] flex items-center justify-center border border-white/20 shadow-xl group-hover:scale-110 transition-transform">
                  <Zap className="w-10 h-10" />
                </div>
              </div>
              <h2 className="text-4xl md:text-5xl font-black mb-6 tracking-tight uppercase">List Your Property</h2>
              <p className="text-white/70 text-lg md:text-xl mb-12 max-w-2xl mx-auto font-medium leading-relaxed">
                Reach thousands of verified tenants in Kabankalan City.
                Manage everything from your premium dashboard.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                <Link to="/register?role=landlord" 
                   className="w-full sm:w-auto bg-white text-blue-600 font-black rounded-2xl px-12 py-5 flex items-center justify-center gap-3 transition-all shadow-2xl hover:bg-blue-50 active:scale-95 text-xs uppercase tracking-widest">
                  Get Started Free
                </Link>
                <Link to="/map" 
                   className="w-full sm:w-auto bg-white/10 hover:bg-white/20 text-white font-black rounded-2xl px-12 py-5 flex items-center justify-center gap-3 transition-all border border-white/20 backdrop-blur-sm active:scale-95 text-xs uppercase tracking-widest">
                  Explore Map
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home

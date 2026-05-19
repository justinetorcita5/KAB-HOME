import { useState } from 'react'
import { Sliders, X, Grip, List, ChevronLeft, ChevronRight } from 'lucide-react'
import ListingCard from '../components/ListingCard'

const Listings = () => {
  const [viewMode, setViewMode] = useState('grid')
  const [filters, setFilters] = useState({
    search: '',
    barangay_id: '',
    type: [],
    price_min: '',
    price_max: '',
    gender: 'any',
    amenities: [],
    sort: 'newest'
  })

  // Mock data
  const listings = [
    {
      id: 1,
      title: 'Cozy Boarding House in Poblacion',
      barangay: 'Poblacion',
      type: 'boarding_house',
      price_min: 1200,
      price_max: 1500,
      is_featured: true,
      landlord_verified: true,
      amenities: ['wifi', 'laundry'],
      is_new: true
    },
    {
      id: 2,
      title: 'Modern Apartment near City Hall',
      barangay: 'Binicuil',
      type: 'apartment',
      price_min: 3500,
      price_max: 5000,
      is_featured: false,
      landlord_verified: true,
      amenities: ['wifi', 'aircon', 'parking']
    }
  ]

  const barangays = [
    { id: 1, name: 'Poblacion' },
    { id: 2, name: 'Binicuil' }
  ]

  const handleTypeChange = (type) => {
    setFilters(prev => ({
      ...prev,
      type: prev.type.includes(type) 
        ? prev.type.filter(t => t !== type)
        : [...prev.type, type]
    }))
  }

  return (
    <div className="min-h-screen bg-slate-50 relative overflow-hidden">
      {/* Background Watermark */}
      <div className="absolute inset-0 z-0 pointer-events-none flex items-center justify-center opacity-[0.03]">
        <img src="/assets/Capstone_logo.png" className="w-[1000px] h-auto grayscale" alt="" />
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12 relative z-10">
        <div className="flex flex-col lg:flex-row gap-10">
          {/* SIDEBAR FILTERS */}
          <aside className="w-full lg:w-80 flex-shrink-0">
            <div className="bg-white/60 backdrop-blur-md rounded-[2.5rem] border border-white/40 p-8 sticky top-24 shadow-sm">
              <h3 className="text-lg font-black text-slate-800 mb-8 flex items-center gap-3 uppercase tracking-tight">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-100">
                  <Sliders className="w-5 h-5" />
                </div>
                Filters
              </h3>

              <div className="space-y-8">
                {/* Search */}
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-2.5 ml-1">Keyword</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      placeholder="Search..."
                      className="w-full text-sm font-medium rounded-2xl px-5 py-3.5 bg-slate-50 border border-slate-100 text-slate-800 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 transition-all"
                      value={filters.search}
                      onChange={(e) => setFilters({...filters, search: e.target.value})}
                    />
                  </div>
                </div>

                {/* Barangay */}
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-2.5 ml-1">Barangay</label>
                  <select 
                    className="w-full text-sm font-black rounded-2xl px-5 py-3.5 bg-slate-50 border border-slate-100 text-slate-800 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 transition-all appearance-none cursor-pointer"
                    value={filters.barangay_id}
                    onChange={(e) => setFilters({...filters, barangay_id: e.target.value})}
                  >
                    <option value="">All Barangays</option>
                    {barangays.map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>

                {/* Type */}
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3 ml-1">Property Type</label>
                  <div className="space-y-2">
                    {['boarding_house', 'apartment', 'bedspace'].map(t => (
                      <label key={t} className="flex items-center gap-3 cursor-pointer group p-2 rounded-xl hover:bg-slate-50 transition-all">
                        <div className="relative flex items-center justify-center">
                          <input 
                            type="checkbox" 
                            className="peer w-5 h-5 rounded-lg border-2 border-slate-200 text-blue-600 focus:ring-blue-500/20 transition-all cursor-pointer"
                            checked={filters.type.includes(t)}
                            onChange={() => handleTypeChange(t)}
                          />
                        </div>
                        <span className="text-xs font-black text-slate-600 group-hover:text-blue-600 transition-colors uppercase tracking-widest">
                          {t.replace('_', ' ')}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Price Range */}
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3 ml-1">Price Range</label>
                  <div className="flex gap-3">
                    <input 
                      type="number" 
                      placeholder="Min"
                      className="w-full text-xs font-black rounded-2xl px-4 py-3.5 bg-slate-50 border border-slate-100 text-slate-800 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 transition-all"
                      value={filters.price_min}
                      onChange={(e) => setFilters({...filters, price_min: e.target.value})}
                    />
                    <input 
                      type="number" 
                      placeholder="Max"
                      className="w-full text-xs font-black rounded-2xl px-4 py-3.5 bg-slate-50 border border-slate-100 text-slate-800 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 transition-all"
                      value={filters.price_max}
                      onChange={(e) => setFilters({...filters, price_max: e.target.value})}
                    />
                  </div>
                </div>

                <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black rounded-[1.5rem] py-4 text-xs uppercase tracking-[0.2em] transition-all shadow-xl shadow-blue-200 active:scale-95 mt-4">
                  Apply Filters
                </button>
                
                <button 
                  onClick={() => setFilters({
                    search: '',
                    barangay_id: '',
                    type: [],
                    price_min: '',
                    price_max: '',
                    gender: 'any',
                    amenities: [],
                    sort: 'newest'
                  })}
                  className="w-full text-center text-[10px] font-black text-slate-400 hover:text-rose-500 uppercase tracking-[0.2em] transition-all py-2 flex items-center justify-center gap-2"
                >
                  <X className="w-3.5 h-3.5" /> Clear All
                </button>
              </div>
            </div>
          </aside>

          {/* MAIN CONTENT */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-10">
              <div>
                <h1 className="text-4xl font-black text-slate-800 tracking-tight mb-2">Explore Properties</h1>
                <p className="text-slate-400 font-medium">{listings.length} premium properties found</p>
              </div>
              
              <div className="flex items-center gap-4 w-full sm:w-auto">
                <select 
                  className="flex-1 sm:flex-none text-xs font-black border border-slate-100 rounded-2xl px-5 py-3.5 focus:outline-none focus:ring-4 focus:ring-blue-500/10 bg-white text-slate-700 shadow-sm appearance-none cursor-pointer uppercase tracking-widest"
                  value={filters.sort}
                  onChange={(e) => setFilters({...filters, sort: e.target.value})}
                >
                  <option value="newest">Newest First</option>
                  <option value="price_asc">Price: Low → High</option>
                  <option value="price_desc">Price: High → Low</option>
                  <option value="rating">Highest Rated</option>
                </select>

                <div className="flex rounded-2xl border border-slate-100 overflow-hidden bg-white shadow-sm p-1">
                  <button 
                    onClick={() => setViewMode('grid')}
                    className={`p-2.5 rounded-xl transition-all ${viewMode === 'grid' ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-slate-400 hover:text-blue-600 hover:bg-blue-50'}`}
                  >
                    <Grip className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => setViewMode('list')}
                    className={`p-2.5 rounded-xl transition-all ${viewMode === 'list' ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-slate-400 hover:text-blue-600 hover:bg-blue-50'}`}
                  >
                    <List className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            <div className={`grid gap-8 ${viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
              {listings.map(listing => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>

            {/* Pagination */}
            <div className="mt-16 flex items-center justify-center gap-3">
              <button className="w-12 h-12 rounded-2xl border border-slate-100 flex items-center justify-center text-slate-400 bg-white hover:bg-blue-50 hover:text-blue-600 hover:border-blue-100 transition-all shadow-sm">
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-black text-sm shadow-xl shadow-blue-200">1</button>
              <button className="w-12 h-12 rounded-2xl border border-slate-100 flex items-center justify-center text-slate-600 bg-white hover:bg-blue-50 hover:text-blue-600 hover:border-blue-100 transition-all shadow-sm font-black text-sm">2</button>
              <button className="w-12 h-12 rounded-2xl border border-slate-100 flex items-center justify-center text-slate-400 bg-white hover:bg-blue-50 hover:text-blue-600 hover:border-blue-100 transition-all shadow-sm">
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Listings

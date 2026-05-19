import { useState, useEffect, useCallback } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { 
  Search, MapPin, ChevronDown, Star, 
  Navigation, Crosshair, Map as MapIcon, Layers,
  Phone, CheckCircle2, ArrowRight, ExternalLink,
  SlidersHorizontal, MapPin as MapPinIcon
} from 'lucide-react'
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Fix Leaflet marker icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const KABANKALAN_COORDS = [9.9836, 122.8136]

const TYPE_COLORS = {
  boarding_house: '#1a56db',
  apartment:      '#7c3aed',
  bedspace:       '#059669',
}

const TYPE_LABELS = {
  boarding_house: 'Boarding House',
  apartment:      'Apartment',
  bedspace:       'Bedspace',
}

// Custom components for Leaflet
const MapEvents = ({ onMoveEnd }) => {
  useMapEvents({
    moveend: (e) => {
      onMoveEnd(e.target.getBounds())
    },
  })
  return null
}

const MapUpdater = ({ center, zoom }) => {
  const map = useMap()
  useEffect(() => {
    if (center) {
      map.setView(center, zoom || 15)
    }
  }, [center, zoom, map])
  return null
}

const MapFinder = () => {
  const [searchParams] = useSearchParams()
  const [barangays, setBarangays] = useState([])
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [mapType, setMapType] = useState('roadmap') // roadmap or satellite
  const [bounds, setBounds] = useState(null)
  const [useBounds, setUseBounds] = useState(false)
  const [showSearchArea, setShowSearchArea] = useState(false)
  const [totalListings, setTotalListings] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [mapCenter, setMapCenter] = useState(null)
  const [mapZoom, setMapZoom] = useState(13)
  const [activeListingId, setActiveListingId] = useState(null)

  // Filters state
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    barangay_id: searchParams.get('barangay_id') || '',
    sort: searchParams.get('sort') || 'newest',
    price_min: parseInt(searchParams.get('price_min')) || 0,
    price_max: parseInt(searchParams.get('price_max')) || 10000,
    types: searchParams.getAll('type[]') || [],
    gender: searchParams.get('gender') || 'any',
    amenities: searchParams.getAll('amenities[]') || [],
  })

  useEffect(() => {
    fetch('/api/get-home-data.php')
      .then(res => res.json())
      .then(res => {
        if (res.success) setBarangays(res.barangays)
      })
  }, [])

  const fetchListings = useCallback(() => {
    setLoading(true)
    const params = new URLSearchParams()
    if (filters.search) params.set('search', filters.search)
    if (filters.barangay_id) params.set('barangay_id', filters.barangay_id)
    params.set('sort', filters.sort)
    if (filters.price_min > 0) params.set('price_min', filters.price_min)
    if (filters.price_max < 10000) params.set('price_max', filters.price_max)
    filters.types.forEach(t => params.append('type[]', t))
    if (filters.gender !== 'any') params.set('gender', filters.gender)
    filters.amenities.forEach(a => params.append('amenities[]', a))
    
    params.set('page', page)
    params.set('per_page', 15)

    if (useBounds && bounds) {
      params.set('ne_lat', bounds.getNorthEast().lat)
      params.set('ne_lng', bounds.getNorthEast().lng)
      params.set('sw_lat', bounds.getSouthWest().lat)
      params.set('sw_lng', bounds.getSouthWest().lng)
    }

    fetch(`/api/get-listings.php?${params.toString()}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setListings(data.listings)
          setTotalListings(data.total)
          setTotalPages(data.pages)
        }
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [filters, page, useBounds, bounds])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchListings()
    }, 400)
    return () => clearTimeout(timer)
  }, [fetchListings])

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
    setPage(1)
    setUseBounds(false)
  }

  const toggleType = (type) => {
    const newTypes = filters.types.includes(type)
      ? filters.types.filter(t => t !== type)
      : [...filters.types, type]
    handleFilterChange('types', newTypes)
  }

  const handleMapMoveEnd = (newBounds) => {
    setBounds(newBounds)
    setShowSearchArea(true)
  }

  const handleSearchArea = () => {
    setUseBounds(true)
    setShowSearchArea(false)
    setPage(1)
  }

  const handleGeolocate = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setMapCenter([pos.coords.latitude, pos.coords.longitude])
        setMapZoom(15)
      })
    }
  }

  const focusOnListing = (listing) => {
    if (listing.latitude && listing.longitude) {
      setMapCenter([listing.latitude, listing.longitude])
      setMapZoom(16)
      setActiveListingId(listing.id)
    }
  }

  const createCustomIcon = (type, isFeatured) => {
    const size = isFeatured ? 24 : 18
    const color = TYPE_COLORS[type] || '#6b7280'
    return L.divIcon({
      className: 'custom-marker',
      html: `<div style="
        width:${size}px;height:${size}px;
        background:${color};
        border:3px solid #fff;
        border-radius:50%;
        box-shadow:0 2px 6px rgba(0,0,0,0.3);
      "></div>`,
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
      popupAnchor: [0, -size / 2],
    })
  }

  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-64px)] overflow-hidden bg-slate-50 relative">
      {/* LEFT PANEL: Filters + Listings */}
      <div className="w-full md:w-2/5 lg:w-[400px] xl:w-[450px] flex flex-col bg-white border-r border-slate-100 overflow-hidden shadow-2xl z-20 relative">
        {/* Background Watermark in Panel */}
        <div className="absolute inset-0 z-0 pointer-events-none flex items-center justify-center opacity-[0.02]">
          <img src="/assets/Capstone_logo.png" className="w-[400px] h-auto grayscale" alt="" />
        </div>

        {/* Filter Panel - Premium Light Style */}
        <div className="p-6 border-b border-slate-100 bg-white/80 backdrop-blur-md relative z-10">
          <div className="mb-6">
            <h1 className="text-2xl font-black text-slate-800 tracking-tight uppercase">Map Finder</h1>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">Discover nearby properties</p>
          </div>

          {/* Search input */}
          <div className="relative mb-4">
            <input 
              type="text" 
              placeholder="Search address, barangay..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="w-full pl-12 pr-5 py-3.5 text-sm font-medium rounded-2xl bg-slate-50 border border-slate-100 text-slate-800 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 transition-all" 
            />
            <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4">
            {/* Barangay */}
            <div className="relative">
              <select 
                value={filters.barangay_id}
                onChange={(e) => handleFilterChange('barangay_id', e.target.value)}
                className="w-full text-xs font-black rounded-2xl pl-4 pr-10 py-3.5 bg-slate-50 border border-slate-100 text-slate-700 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 transition-all appearance-none cursor-pointer uppercase tracking-widest"
              >
                <option value="">All Barangays</option>
                {barangays.map(b => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
            {/* Sort */}
            <div className="relative">
              <select 
                value={filters.sort}
                onChange={(e) => handleFilterChange('sort', e.target.value)}
                className="w-full text-xs font-black rounded-2xl pl-4 pr-10 py-3.5 bg-slate-50 border border-slate-100 text-slate-700 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 transition-all appearance-none cursor-pointer uppercase tracking-widest"
              >
                <option value="newest">Newest First</option>
                <option value="price_asc">Price: Low-High</option>
                <option value="price_desc">Price: High-Low</option>
                <option value="rating">Top Rated</option>
              </select>
              <ChevronDown className="w-4 h-4 absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>

          {/* Toggle advanced filters */}
          <button 
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center gap-2 text-[10px] font-black text-blue-600 hover:text-blue-700 uppercase tracking-[0.2em] mb-4 transition-all"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" /> 
            Advanced Filters
            <ChevronDown className={`w-3 h-3 transition-transform duration-300 ${showAdvanced ? 'rotate-180' : ''}`} />
          </button>

          {/* Advanced filters (collapsible) */}
          {showAdvanced && (
            <div className="space-y-5 pb-4 pt-2 border-t border-slate-50 animate-in fade-in slide-in-from-top-2">
              <div>
                <div className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 ml-1">Property Type</div>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(TYPE_LABELS).map(([val, label]) => (
                    <button
                      key={val}
                      onClick={() => toggleType(val)}
                      className={`text-[9px] font-black px-4 py-2 rounded-xl border transition-all uppercase tracking-widest ${
                        filters.types.includes(val) 
                          ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-200' 
                          : 'bg-white text-slate-600 border-slate-100 hover:border-blue-400'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 ml-1 flex justify-between">
                  Price Limit: <span className="text-blue-600">₱{filters.price_max.toLocaleString()}</span>
                </div>
                <input 
                  type="range" min="0" max="10000" step="500" 
                  value={filters.price_max}
                  onChange={(e) => handleFilterChange('price_max', e.target.value)}
                  className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>

              <div>
                <div className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 ml-1">Gender Preference</div>
                <div className="flex gap-5">
                  {['any', 'male', 'female'].map(g => (
                    <label key={g} className="flex items-center gap-2 cursor-pointer text-[10px] font-black text-slate-600 hover:text-blue-600 transition-colors uppercase tracking-widest">
                      <input 
                        type="radio" name="gender" value={g} 
                        checked={filters.gender === g}
                        onChange={(e) => handleFilterChange('gender', e.target.value)}
                        className="w-4 h-4 text-blue-600 border-slate-200 focus:ring-blue-500/20"
                      />
                      <span>{g}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Results count + Search Area button */}
          <div className="flex items-center justify-between pt-2">
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.3em]">
              {loading ? 'Searching...' : `${totalListings} Listings`}
            </span>
            {showSearchArea && (
              <button 
                onClick={handleSearchArea}
                className="text-[10px] font-black bg-slate-800 hover:bg-slate-900 text-white rounded-xl px-4 py-2.5 transition-all flex items-center gap-2 shadow-xl shadow-slate-200 uppercase tracking-widest animate-bounce"
              >
                <Navigation className="w-3.5 h-3.5" /> SEARCH AREA
              </button>
            )}
          </div>
        </div>

        {/* Listings Panel */}
        <div className="flex-1 overflow-y-auto bg-slate-50/50 p-5 space-y-4 custom-scrollbar relative z-10">
          {loading && page === 1 ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-12 h-12 border-4 border-blue-600/10 border-t-blue-600 rounded-full animate-spin mb-4"></div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Finding your home...</p>
            </div>
          ) : listings.length === 0 ? (
            <div className="text-center py-20 bg-white/60 backdrop-blur-md rounded-[2rem] border border-white/40 p-8 shadow-sm">
              <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6 ring-8 ring-blue-50/30">
                <MapPinIcon className="w-8 h-8 text-blue-200" />
              </div>
              <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight mb-2">No properties found</h3>
              <p className="text-xs text-slate-400 font-medium">Try expanding your search area or filters.</p>
            </div>
          ) : (
            <>
              {listings.map((l) => (
                <div 
                  key={l.id}
                  onClick={() => focusOnListing(l)}
                  className={`group bg-white rounded-[2rem] shadow-sm hover:shadow-xl border-2 transition-all cursor-pointer overflow-hidden p-4 ${
                    activeListingId === l.id ? 'border-blue-500 ring-4 ring-blue-500/10' : 'border-transparent hover:border-blue-100'
                  }`}
                >
                  <div className="flex gap-5">
                    <div className="relative flex-shrink-0 w-32 h-24 rounded-2xl overflow-hidden shadow-md">
                      <img 
                        src={l.primary_image} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        onError={(e) => e.target.src = 'https://placehold.co/200x150/e5e7eb/9ca3af?text=No+Image'}
                      />
                      {l.is_featured && <span className="absolute top-2 left-2 bg-amber-400 text-amber-900 text-[9px] font-black rounded-lg px-2 py-0.5 shadow-sm">FEATURED</span>}
                      {l.is_new && <span className="absolute bottom-2 left-2 bg-emerald-500 text-white text-[9px] font-black px-2 py-0.5 rounded-lg shadow-sm">NEW</span>}
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between py-1">
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className={`text-[8px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest border ${
                            l.type === 'boarding_house' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                            l.type === 'apartment' ? 'bg-rose-50 text-rose-600 border-rose-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                          }`}>
                            {TYPE_LABELS[l.type] || l.type}
                          </span>
                          {l.landlord_verified && <CheckCircle2 className="w-4 h-4 text-blue-500 fill-current" />}
                        </div>
                        <h3 className="font-black text-slate-800 text-sm line-clamp-1 group-hover:text-blue-600 transition-colors mb-1 uppercase tracking-tight">{l.title}</h3>
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400">
                          <MapPin className="w-3.5 h-3.5 text-rose-500" />
                          <span className="truncate uppercase tracking-wider">{l.barangay}</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-base font-black text-blue-600">₱{l.price_min.toLocaleString()}</span>
                        <div className="flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-lg">
                          <Star className="w-3 h-3 text-amber-400 fill-current" />
                          <span className="text-[10px] font-black text-amber-600">{l.avg_rating || '5.0'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-slate-50 flex gap-3">
                    <Link to={`/listing/${l.id}`} className="flex-1 text-center text-[10px] font-black bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-3 transition-all shadow-lg shadow-blue-200 active:scale-95 uppercase tracking-widest">
                      VIEW DETAILS
                    </Link>
                    <a href={`https://wa.me/63${l.landlord_phone?.replace(/^0/, '')}`} target="_blank" rel="noreferrer" className="bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl px-4 flex items-center justify-center transition-all shadow-lg shadow-emerald-200 active:scale-95">
                      <Phone className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              ))}
              
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 py-6">
                  <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="p-3 rounded-xl bg-white border border-slate-100 text-slate-400 disabled:opacity-30 hover:text-blue-600 hover:border-blue-100 transition-all shadow-sm">
                    <ChevronDown className="w-5 h-5 rotate-90" />
                  </button>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-4">Page {page} of {totalPages}</span>
                  <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)} className="p-3 rounded-xl bg-white border border-slate-100 text-slate-400 disabled:opacity-30 hover:text-blue-600 hover:border-blue-100 transition-all shadow-sm">
                    <ChevronDown className="w-5 h-5 -rotate-90" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* RIGHT PANEL: Map */}
      <div className="flex-1 relative bg-slate-100">
        <div className="absolute top-4 right-4 z-[1000] flex flex-col gap-2">
          <button onClick={handleGeolocate} className="w-10 h-10 bg-white rounded-xl shadow-xl flex items-center justify-center text-slate-600 hover:text-blue-600 transition-all border border-slate-100 active:scale-90" title="Find my location">
            <Crosshair className="w-5 h-5" />
          </button>
          <div className="flex flex-col bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden">
            <button onClick={() => setMapType('roadmap')} className={`p-2.5 transition-colors ${mapType === 'roadmap' ? 'bg-blue-50 text-blue-600' : 'text-slate-500 hover:bg-slate-50'}`} title="Map View">
              <MapIcon className="w-5 h-5" />
            </button>
            <button onClick={() => setMapType('satellite')} className={`p-2.5 transition-colors ${mapType === 'satellite' ? 'bg-blue-50 text-blue-600' : 'text-slate-500 hover:bg-slate-50'}`} title="Satellite View">
              <Layers className="w-5 h-5" />
            </button>
          </div>
        </div>

        <MapContainer center={KABANKALAN_COORDS} zoom={13} className="w-full h-full" zoomControl={false}>
          <TileLayer 
            url={mapType === 'roadmap' ? "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" : "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"}
            attribution='&copy; OpenStreetMap contributors'
          />
          <MapEvents onMoveEnd={handleMapMoveEnd} />
          <MapUpdater center={mapCenter} zoom={mapZoom} />

          {listings.map(l => (
            l.latitude && l.longitude && (
              <Marker 
                key={l.id} 
                position={[l.latitude, l.longitude]} 
                icon={createCustomIcon(l.type, l.is_featured)}
                eventHandlers={{ click: () => setActiveListingId(l.id) }}
              >
                <Popup className="custom-popup">
                  <div className="w-64 -m-4 overflow-hidden rounded-xl bg-white shadow-2xl">
                    <div className="relative h-32">
                      <img src={l.primary_image} className="w-full h-full object-cover" onError={(e) => e.target.src = 'https://placehold.co/260x140/e5e7eb/9ca3af?text=No+Image'} />
                      <div className="absolute top-2 left-2 px-2 py-0.5 rounded-lg bg-white/90 backdrop-blur-md text-[9px] font-black uppercase text-blue-600 border border-blue-100">
                        {TYPE_LABELS[l.type] || l.type}
                      </div>
                    </div>
                    <div className="p-3.5 space-y-2">
                      <h3 className="text-sm font-black text-slate-900 line-clamp-1">{l.title}</h3>
                      <div className="flex items-center gap-1 text-[10px] font-bold text-slate-500">
                        <MapPin className="w-3.5 h-3.5 text-blue-500" /> {l.barangay}
                      </div>
                      <div className="flex items-center justify-between py-1 border-y border-slate-50">
                        <span className="text-base font-black text-blue-600">₱{l.price_min.toLocaleString()}</span>
                        <div className="flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-lg text-amber-600 font-bold text-[10px]">
                          <Star className="w-2.5 h-2.5 fill-current" /> {l.avg_rating || 'New'}
                        </div>
                      </div>
                      <div className="flex gap-2 pt-1">
                        <Link to={`/listing/${l.id}`} className="flex-1 bg-slate-900 text-white text-[10px] font-bold py-2.5 rounded-lg text-center hover:bg-blue-600 transition-colors flex items-center justify-center gap-1.5 shadow-sm">
                          DETAILS <ArrowRight className="w-3 h-3" />
                        </Link>
                        <a href={`https://www.google.com/maps/dir/?api=1&destination=${l.latitude},${l.longitude}`} target="_blank" rel="noreferrer" className="p-2.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors shadow-sm">
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </div>
                    </div>
                  </div>
                </Popup>
              </Marker>
            )
          ))}
        </MapContainer>
      </div>

      <style>{`
        .custom-popup .leaflet-popup-content-wrapper { padding: 0; overflow: hidden; border-radius: 0.75rem; }
        .custom-popup .leaflet-popup-content { margin: 0; width: auto !important; }
        .custom-popup .leaflet-popup-tip-container { display: none; }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
      `}</style>
    </div>
  )
}

export default MapFinder

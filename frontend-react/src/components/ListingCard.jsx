import { Link } from 'react-router-dom'
import { MapPin, Star, CheckCircle2, Heart } from 'lucide-react'

const ListingCard = ({ listing }) => {
  const isFav = false // Later from state/context

  const decodeHTMLEntities = (text) => {
    if (!text) return '';
    const txt = document.createElement('textarea');
    txt.innerHTML = text;
    return txt.value;
  };

  // Determine card theme based on listing type
  const isApartment = listing.type === 'apartment'
  const themeColor = isApartment ? 'bg-[#e11d48]' : 'bg-[#1a56db]' // Red for apartment, Blue for boarding house

  return (
    <div className="rounded-2xl overflow-hidden group transition-all duration-300 hover:shadow-xl border border-gray-100 bg-white flex flex-col h-full">
      {/* Colorful Header Section */}
      <div className={`relative h-44 ${themeColor} flex items-center justify-center p-6 text-center overflow-hidden`}>
        {/* Subtle pattern or overlay could go here */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
        
        <h2 className="text-white text-2xl font-bold z-10 leading-tight">
          {decodeHTMLEntities(listing.title)}
        </h2>
        
        {/* Badges Overlay */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-20">
          {listing.is_featured && (
            <span className="bg-white/20 backdrop-blur-md text-white text-[10px] font-bold rounded-full px-2.5 py-1 flex items-center gap-1 border border-white/30">
              <Star className="w-2.5 h-2.5 fill-current" /> FEATURED
            </span>
          )}
          {listing.is_new && (
            <span className="bg-[#22c55e] text-white text-[10px] font-bold rounded-full px-2.5 py-1 shadow-sm uppercase tracking-wider">NEW</span>
          )}
        </div>

        {/* Favorite Button */}
        <button className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center hover:bg-white/20 transition-all border border-white/20 z-20 group/fav">
          <Heart className={`w-4 h-4 transition-colors ${isFav ? 'text-red-500 fill-current' : 'text-white/70 group-hover/fav:text-white'}`} />
        </button>

        {/* Low Slots Alert */}
        {listing.available_slots <= 2 && listing.available_slots > 0 && (
          <div className="absolute bottom-3 left-3 bg-[#ef4444] text-white text-[10px] font-bold rounded-full px-2.5 py-1 flex items-center gap-1 shadow-md z-20">
            <span className="animate-pulse">🔥</span> Only {listing.available_slots} slot{listing.available_slots > 1 ? 's' : ''} left!
          </div>
        )}
      </div>

      {/* Content Section */}
      <div className="p-5 flex-grow flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className={`text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full ${isApartment ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-blue-600'} border border-current opacity-70`}>
            {listing.type?.replace('_', ' ')}
          </span>
          {listing.landlord_verified && (
            <span className="text-blue-600 text-[11px] font-bold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 fill-current" /> VERIFIED
            </span>
          )}
        </div>

        <h3 className="font-bold text-slate-800 text-lg mb-1 line-clamp-1 group-hover:text-blue-600 transition-colors">
          <Link to={`/listing/${listing.id}`}>{decodeHTMLEntities(listing.title)} - {listing.barangay}</Link>
        </h3>

        <div className="flex items-center gap-1.5 text-sm mb-4 text-slate-500 font-medium">
          <MapPin className="w-4 h-4 text-blue-500" />
          {listing.barangay}
        </div>
        
        {/* Amenities */}
        <div className="flex flex-wrap gap-2 mb-6">
          {(Array.isArray(listing.amenities) ? listing.amenities : []).slice(0, 4).map((a, i) => (
            <div key={i} className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 bg-slate-50 border border-slate-100 rounded-lg px-2.5 py-1 capitalize">
              <span className="text-blue-500">
                {/* Simplified amenity icons */}
                {a === 'wifi' && '📶'}
                {a === 'aircon' && '❄️'}
                {a === 'water' && '💧'}
                {a === 'electric' && '⚡'}
                {a === 'cctv' && '📹'}
              </span>
              {a.replace('_', ' ')}
            </div>
          ))}
        </div>

        {/* Price and Rating */}
        <div className="mt-auto pt-5 border-t border-slate-100 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-2xl font-black text-slate-900 leading-none">
              ₱{(listing.price_min || 0).toLocaleString()} {listing.price_max ? `- ₱${listing.price_max.toLocaleString()}` : ''}
            </span>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1.5">
              / MONTH • {(listing.available_slots || 0)} slots left
            </span>
          </div>
          
          <div className="flex flex-col items-end">
            <div className="flex items-center gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star 
                  key={i} 
                  className={`w-3.5 h-3.5 ${i < Math.floor(listing.avg_rating || 0) ? 'text-amber-400 fill-current' : 'text-slate-200'}`} 
                />
              ))}
            </div>
            <span className="text-[11px] font-bold text-slate-400 mt-1">
              {listing.avg_rating > 0 ? listing.avg_rating : '0.0'}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ListingCard

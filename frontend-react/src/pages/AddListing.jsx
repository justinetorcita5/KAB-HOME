import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { 
  ArrowLeft, 
  Info, 
  MapPin, 
  ListChecks, 
  Eye, 
  ArrowRight, 
  Send,
  Upload,
  X,
  Plus,
  Wifi,
  Wind,
  ParkingCircle,
  Droplets,
  Zap,
  ChefHat,
  Shirt,
  Video,
  ShieldCheck,
  Utensils,
  TreePine,
  Dog,
  Armchair,
  CheckCircle2,
  AlertCircle,
  Menu
} from 'lucide-react'
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { motion, AnimatePresence } from 'framer-motion'
import axios from 'axios'
import { useAuth } from '../hooks/useAuth'
import DashboardSidebar from '../components/DashboardSidebar'

// Fix Leaflet marker icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const KABANKALAN_COORDS = [9.9836, 122.8136]

const AMENITY_OPTIONS = [
  { id: 'wifi', label: 'WiFi', icon: Wifi },
  { id: 'aircon', label: 'Air-con', icon: Wind },
  { id: 'parking', label: 'Parking', icon: ParkingCircle },
  { id: 'water', label: 'Water', icon: Droplets },
  { id: 'electric', label: 'Electric', icon: Zap },
  { id: 'kitchen', label: 'Kitchen', icon: ChefHat },
  { id: 'laundry', label: 'Laundry', icon: Shirt },
  { id: 'cctv', label: 'CCTV', icon: Video },
  { id: 'security', label: 'Security', icon: ShieldCheck },
  { id: 'meals', label: 'Meals', icon: Utensils },
  { id: 'garden', label: 'Garden', icon: TreePine },
  { id: 'pet_friendly', label: 'Pet Friendly', icon: Dog },
  { id: 'furnished', label: 'Furnished', icon: Armchair },
]

const PROPERTY_TYPES = [
  { id: 'boarding_house', label: 'Boarding House' },
  { id: 'apartment', label: 'Apartment' },
  { id: 'bedspace', label: 'Bedspace' },
]

// Separate component for map events to avoid context issues
const MapHandler = ({ position, onPositionChange }) => {
  const map = useMap()
  
  useMapEvents({
    click(e) {
      onPositionChange(e.latlng)
    },
  })

  useEffect(() => {
    if (position && position[0] && position[1]) {
      map.setView(position, map.getZoom())
    }
  }, [position, map])

  return position ? <Marker position={position} /> : null
}

const AddListing = () => {
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)
  const [barangays, setBarangays] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: '',
    gender_preference: 'any',
    price_min: '',
    price_max: '',
    available_slots: 1,
    barangay_id: '',
    address: '',
    latitude: KABANKALAN_COORDS[0],
    longitude: KABANKALAN_COORDS[1],
    amenities: []
  })
  
  const [images, setImages] = useState([])
  const [imagePreviews, setImagePreviews] = useState([])
  const [isAddingBarangay, setIsAddingBarangay] = useState(false)
  const [newBarangayName, setNewBarangayName] = useState('')

  useEffect(() => {
    fetch('/api/get-home-data.php')
      .then(res => res.json())
      .then(res => {
        if (res.success) setBarangays(res.barangays)
      })
      .catch(err => console.error('Failed to load barangays:', err))
  }, [])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    if (name === 'barangay_id' && value === 'add_new') {
      setIsAddingBarangay(true)
      return
    }
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleAddNewBarangay = async () => {
      if (!newBarangayName.trim()) return
      setLoading(true)
      try {
        // Try simple JSON first, as it's cleaner
        const res = await axios.post('/api/add-barangay.php', {
          name: newBarangayName,
          latitude: formData.latitude,
          longitude: formData.longitude
        }, { withCredentials: true })
        
        if (res.data.success) {
          const newB = { 
            id: res.data.id, 
            name: res.data.name, 
            latitude: res.data.latitude, 
            longitude: res.data.longitude 
          }
          setBarangays(prev => [...prev, newB].sort((a, b) => a.name.localeCompare(b.name)))
          setFormData(prev => ({ ...prev, barangay_id: res.data.id.toString() }))
          setIsAddingBarangay(false)
          setNewBarangayName('')
          setError('') 
        } else {
          setError(res.data.error || 'Failed to add barangay')
        }
      } catch (err) {
        console.error('Add barangay error:', err)
        // If it's a response error, show the server's error message
        if (err.response?.data?.error) {
          setError(err.response.data.error)
        } else {
          setError('Network error: Could not reach the server. Please check your connection.')
        }
      } finally {
        setLoading(false)
      }
    }

  const toggleAmenity = (id) => {
    setFormData(prev => {
      const amenities = prev.amenities.includes(id)
        ? prev.amenities.filter(a => a !== id)
        : [...prev.amenities, id]
      return { ...prev, amenities }
    })
  }

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files)
    if (images.length + files.length > 5) {
      alert('Maximum 5 images allowed')
      return
    }

    const newImages = [...images, ...files]
    setImages(newImages)

    const newPreviews = files.map(file => URL.createObjectURL(file))
    setImagePreviews(prev => [...prev, ...newPreviews])
  }

  const removeImage = (index) => {
    const newImages = [...images]
    newImages.splice(index, 1)
    setImages(newImages)

    const newPreviews = [...imagePreviews]
    URL.revokeObjectURL(newPreviews[index])
    newPreviews.splice(index, 1)
    setImagePreviews(newPreviews)
  }

  const goToStep = (step) => {
    if (step > currentStep) {
      if (currentStep === 1) {
        if (!formData.title || !formData.type || !formData.price_min) {
          setError('Please fill in Title, Property Type, and Minimum Price before proceeding.')
          return
        }
      }
      if (currentStep === 2) {
        if (!formData.barangay_id) {
          setError('Please select a barangay.')
          return
        }
      }
    }
    setError('')
    setCurrentStep(step)
    // Scroll to top of form
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const data = new FormData()
    Object.keys(formData).forEach(key => {
      if (key === 'amenities') {
        data.append(key, JSON.stringify(formData[key]))
      } else {
        data.append(key, formData[key])
      }
    })

    images.forEach(image => {
      data.append('images[]', image)
    })

    try {
      const res = await axios.post('/api/add-listing.php', data, {
        withCredentials: true,
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      if (res.data.success) {
        navigate('/dashboard/manage-listings')
      } else {
        setError(res.data.error || 'Failed to submit listing.')
      }
    } catch (err) {
      console.error('Add listing submission error:', err.response?.data || err.message)
      setError(err.response?.data?.error || 'An error occurred during submission.')
    } finally {
      setLoading(false)
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin"></div>
      </div>
    )
  }

  if (!user) {
    navigate('/login')
    return null
  }

  const steps = [
    { id: 1, label: 'Basic Info', icon: Info },
    { id: 2, label: 'Location', icon: MapPin },
    { id: 3, label: 'Amenities & Images', icon: ListChecks },
    { id: 4, label: 'Preview', icon: Eye },
  ]

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-hidden font-sans">
      <DashboardSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-72 overflow-y-auto h-screen relative bg-slate-200/50">
        
        {/* Background Watermark */}
        <div className="fixed inset-0 z-0 pointer-events-none flex flex-col items-center justify-center opacity-[0.05]">
          <img src="/assets/Capstone_logo.png" className="w-[600px] h-auto grayscale mb-4" alt="" />
          <div className="text-center">
            <div className="text-4xl font-black text-slate-900 tracking-[0.2em] uppercase mb-2">KAB-HOME</div>
            <div className="h-1 w-full bg-slate-900 mb-4"></div>
            <div className="text-xl font-bold text-slate-700 tracking-[0.3em] uppercase">Housing Mapping System</div>
            <div className="text-sm font-medium text-slate-500 tracking-[0.5em] uppercase mt-2">Kabankalan City</div>
          </div>
        </div>

        {/* Header Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/80 backdrop-blur-md border-b border-gray-200 flex items-center justify-between px-8 shadow-sm">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden p-2 text-gray-500 hover:text-blue-600 transition">
              <Menu className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-4">
              <Link to="/dashboard" className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-400 hover:text-blue-600">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div>
                <h1 className="text-xl font-bold text-slate-800">Add New Listing</h1>
                <p className="text-xs text-slate-500">Fill in the details to submit for review.</p>
              </div>
            </div>
          </div>
        </header>

        <main className="p-8 max-w-5xl w-full mx-auto relative z-10">
          {/* Progress Stepper - Image 2 Style */}
          <div className="mb-10 max-w-4xl mx-auto">
            <div className="flex items-center justify-between relative px-10">
              {/* Connector Lines */}
              <div className="absolute top-5 left-20 right-20 h-0.5 bg-slate-200 z-0">
                <div 
                  className="h-full bg-blue-600 transition-all duration-500" 
                  style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
                ></div>
              </div>

              {steps.map((step) => (
                <div key={step.id} className="relative z-10 flex flex-col items-center gap-2">
                  <div 
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 border-2 ${
                      currentStep === step.id 
                        ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-200' 
                        : currentStep > step.id 
                          ? 'bg-blue-600 text-white border-blue-600' 
                          : 'bg-white text-slate-400 border-slate-200'
                    }`}
                  >
                    {currentStep > step.id ? <CheckCircle2 className="w-5 h-5" /> : step.id}
                  </div>
                  <span className={`text-[12px] font-semibold whitespace-nowrap ${
                    currentStep >= step.id ? 'text-blue-600' : 'text-slate-400'
                  }`}>
                    {step.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }} 
              animate={{ opacity: 1, y: 0 }}
              className="mb-8 p-5 rounded-2xl bg-red-50 border border-red-100 text-red-600 text-sm flex items-center gap-3 font-bold shadow-sm"
            >
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="pb-20">
            <AnimatePresence mode="wait">
              {/* STEP 1: BASIC INFO */}
              {currentStep === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-white rounded-2xl p-8 border border-gray-100 shadow-xl shadow-slate-200/40"
                >
                  <div className="flex items-center gap-3 mb-8">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                      <Info className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-slate-800">Basic Information</h2>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
                    {/* Title */}
                    <div className="md:col-span-6 space-y-2">
                      <label className="text-sm font-semibold text-slate-700">Listing Title *</label>
                      <input 
                        type="text" name="title" required placeholder="e.g. Cozy Boarding House near City Hall"
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-slate-800 font-medium placeholder:text-slate-400"
                        value={formData.title} onChange={handleInputChange}
                      />
                    </div>

                    {/* Description */}
                    <div className="md:col-span-6 space-y-2">
                      <label className="text-sm font-semibold text-slate-700">Description</label>
                      <textarea 
                        name="description" rows="4" placeholder="Describe your property — amenities, nearby landmarks, house rules..."
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-slate-800 font-medium placeholder:text-slate-400"
                        value={formData.description} onChange={handleInputChange}
                      ></textarea>
                    </div>

                    {/* Property Type */}
                    <div className="md:col-span-3 space-y-2">
                      <label className="text-sm font-semibold text-slate-700">Property Type *</label>
                      <select
                        name="type" required
                        value={formData.type} onChange={handleInputChange}
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-slate-800 font-medium"
                      >
                        <option value="">Select Type</option>
                        {PROPERTY_TYPES.map(t => (
                          <option key={t.id} value={t.id}>{t.label}</option>
                        ))}
                      </select>
                    </div>

                    {/* Gender Preference */}
                    <div className="md:col-span-3 space-y-2">
                      <label className="text-sm font-semibold text-slate-700">Gender Preference</label>
                      <select
                        name="gender_preference"
                        value={formData.gender_preference} onChange={handleInputChange}
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-slate-800 font-medium"
                      >
                        <option value="any">Any / Mixed</option>
                        <option value="male">Male Only</option>
                        <option value="female">Female Only</option>
                      </select>
                    </div>

                    {/* Min Price */}
                    <div className="md:col-span-2 space-y-2">
                      <label className="text-sm font-semibold text-slate-700">Minimum Price (₱) *</label>
                      <input 
                        type="number" name="price_min" required placeholder="1500"
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-slate-800 font-medium"
                        value={formData.price_min} onChange={handleInputChange}
                      />
                    </div>

                    {/* Max Price */}
                    <div className="md:col-span-2 space-y-2">
                      <label className="text-sm font-semibold text-slate-700">Maximum Price (₱)</label>
                      <input 
                        type="number" name="price_max" placeholder="3000"
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-slate-800 font-medium"
                        value={formData.price_max} onChange={handleInputChange}
                      />
                    </div>

                    {/* Available Slots */}
                    <div className="md:col-span-2 space-y-2">
                      <label className="text-sm font-semibold text-slate-700">Available Slots</label>
                      <input 
                        type="number" name="available_slots" min="1"
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-slate-800 font-medium"
                        value={formData.available_slots} onChange={handleInputChange}
                      />
                    </div>
                  </div>

                  <div className="mt-10 flex justify-end">
                    <button
                      type="button" onClick={() => goToStep(2)}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-3 rounded-xl shadow-lg shadow-blue-200 flex items-center gap-2 transition-all active:scale-95"
                    >
                      Next Step <ArrowRight className="w-5 h-5" />
                    </button>
                  </div>
                </motion.div>
              )}

              {currentStep === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-xl shadow-slate-200/40">
                    <h3 className="text-lg font-bold text-slate-800 mb-2 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                        <MapPin className="w-5 h-5" />
                      </div>
                      Property Location
                    </h3>
                    <p className="text-xs font-medium text-slate-400 mb-8 ml-13">Click on the map to set exact location</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700">Barangay *</label>
                        {isAddingBarangay ? (
                          <div className="flex gap-2">
                            <input 
                              type="text" 
                              placeholder="Enter new barangay name"
                              className="flex-1 px-4 py-3 bg-white border border-blue-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 font-medium"
                              value={newBarangayName}
                              onChange={(e) => setNewBarangayName(e.target.value)}
                              autoFocus
                            />
                            <button 
                              type="button"
                              onClick={handleAddNewBarangay}
                              className="bg-blue-600 text-white px-4 rounded-xl font-bold hover:bg-blue-700 transition-colors"
                            >
                              Add
                            </button>
                            <button 
                              type="button"
                              onClick={() => setIsAddingBarangay(false)}
                              className="bg-slate-100 text-slate-500 px-4 rounded-xl font-bold hover:bg-slate-200 transition-colors"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <select 
                            name="barangay_id" required value={formData.barangay_id} onChange={(e) => {
                              handleInputChange(e)
                              const b = barangays.find(x => x.id == e.target.value)
                              if (b) {
                                setFormData(prev => ({ ...prev, latitude: parseFloat(b.latitude), longitude: parseFloat(b.longitude) }))
                              }
                            }}
                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-slate-800 font-medium"
                          >
                            <option value="">Select barangay...</option>
                            {barangays.map(b => (
                              <option key={b.id} value={b.id}>{b.name}</option>
                            ))}
                            <option value="add_new" className="text-blue-600 font-bold">+ Add New Barangay...</option>
                          </select>
                        )}
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700">Full Address</label>
                        <input 
                          type="text" name="address" value={formData.address} onChange={handleInputChange}
                          placeholder="Purok, Street, Sitio..."
                          className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-slate-800 font-medium"
                        />
                      </div>
                    </div>

                    <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-inner h-[400px] z-10 relative">
                      <MapContainer center={KABANKALAN_COORDS} zoom={14} className="h-full w-full">
                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        <MapHandler 
                          position={[formData.latitude, formData.longitude]} 
                          onPositionChange={(pos) => setFormData(prev => ({ ...prev, latitude: pos.lat, longitude: pos.lng }))}
                        />
                      </MapContainer>
                    </div>
                  </div>

                  <div className="flex justify-between pt-4">
                    <button 
                      type="button" onClick={() => goToStep(1)}
                      className="bg-slate-100 text-slate-600 font-bold rounded-xl px-8 py-3 text-sm transition-all hover:bg-slate-200 flex items-center gap-2 active:scale-95"
                    >
                      <ArrowLeft className="w-5 h-5" />
                      Back
                    </button>
                    <button 
                      type="button" onClick={() => goToStep(3)}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-8 py-3 text-sm transition-all shadow-lg shadow-blue-200 flex items-center gap-2 active:scale-95 group"
                    >
                      Next: Amenities & Images
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </motion.div>
              )}

              {currentStep === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-8"
                >
                  <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-xl shadow-slate-200/40">
                    <h3 className="text-lg font-bold text-slate-800 mb-8 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                        <ListChecks className="w-5 h-5" />
                      </div>
                      Amenities
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                      {AMENITY_OPTIONS.map(opt => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => toggleAmenity(opt.id)}
                          className={`flex items-center gap-3 p-4 rounded-xl border transition-all duration-300 ${
                            formData.amenities.includes(opt.id)
                              ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-200 scale-[1.02]'
                              : 'bg-slate-50 border-slate-100 text-slate-500 hover:border-blue-200 hover:bg-white'
                          }`}
                        >
                          <opt.icon className={`w-4 h-4 ${formData.amenities.includes(opt.id) ? 'text-white' : 'text-blue-500'}`} />
                          <span className="text-[11px] font-bold uppercase tracking-tight">{opt.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-xl shadow-slate-200/40">
                    <h3 className="text-lg font-bold text-slate-800 mb-2 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                        <Upload className="w-5 h-5" />
                      </div>
                      Property Images
                    </h3>
                    <p className="text-xs font-medium text-slate-400 mb-8 ml-13">Max 5 images (JPG, PNG, WebP — max 2MB each)</p>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                      {imagePreviews.map((url, i) => (
                        <div key={i} className="relative group aspect-[4/3] rounded-xl overflow-hidden shadow-sm border border-slate-200">
                          <img src={url} className="w-full h-full object-cover transition-transform group-hover:scale-110" alt="" />
                          {i === 0 && (
                            <div className="absolute top-2 left-2 bg-blue-600 text-white text-[8px] font-bold px-2 py-1 rounded shadow-lg uppercase tracking-widest z-10">Main</div>
                          )}
                          <button 
                            type="button" onClick={() => removeImage(i)}
                            className="absolute top-2 right-2 w-7 h-7 bg-white/90 backdrop-blur-md rounded-lg flex items-center justify-center text-red-500 opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500 hover:text-white shadow-lg z-10"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                      {imagePreviews.length < 5 && (
                        <label className="aspect-[4/3] rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-blue-500 hover:bg-blue-50/20 transition-all group relative overflow-hidden">
                          <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-blue-100 group-hover:text-blue-600 transition-all">
                            <Plus className="w-5 h-5" />
                          </div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest group-hover:text-blue-600">Add Photo</span>
                          <input type="file" multiple accept="image/*" onChange={handleImageChange} className="hidden" />
                        </label>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-between pt-4">
                    <button 
                      type="button" onClick={() => goToStep(2)}
                      className="bg-slate-100 text-slate-600 font-bold rounded-xl px-8 py-3 text-sm transition-all hover:bg-slate-200 flex items-center gap-2 active:scale-95"
                    >
                      <ArrowLeft className="w-5 h-5" />
                      Back
                    </button>
                    <button 
                      type="button" onClick={() => goToStep(4)}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-8 py-3 text-sm transition-all shadow-lg shadow-blue-200 flex items-center gap-2 active:scale-95 group"
                    >
                      Preview Listing
                      <Eye className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    </button>
                  </div>
                </motion.div>
              )}

              {currentStep === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-8"
                >
                  <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-xl shadow-slate-200/40">
                    <h3 className="text-lg font-bold text-slate-800 mb-10 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                        <Eye className="w-5 h-5" />
                      </div>
                      Preview Your Listing
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                      <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-6">
                          <div className="col-span-2">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Listing Title</span>
                            <p className="font-bold text-lg text-slate-900">{formData.title}</p>
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Type</span>
                            <p className="font-bold text-slate-700 capitalize text-sm">{formData.type.replace('_', ' ')}</p>
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Price Range</span>
                            <p className="font-bold text-blue-600 text-sm">₱{Number(formData.price_min).toLocaleString()} {formData.price_max ? `– ₱${Number(formData.price_max).toLocaleString()}` : ''}</p>
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Available Slots</span>
                            <p className="font-bold text-slate-700 text-sm">{formData.available_slots}</p>
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Gender</span>
                            <p className="font-bold text-slate-700 capitalize text-sm">{formData.gender_preference}</p>
                          </div>
                        </div>

                        <div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Full Address</span>
                          <p className="text-sm font-medium text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
                            {formData.address}, {barangays.find(b => b.id == formData.barangay_id)?.name}
                          </p>
                        </div>

                        <div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Description</span>
                          <p className="text-sm text-slate-500 leading-relaxed font-medium bg-slate-50 p-4 rounded-xl border border-slate-100 italic">
                            {formData.description || 'No description provided.'}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-6">
                        <div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-3">Amenities</span>
                          <div className="flex flex-wrap gap-2">
                            {formData.amenities.map(id => {
                              const opt = AMENITY_OPTIONS.find(o => o.id === id)
                              return (
                                <span key={id} className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-600 text-[10px] font-bold uppercase rounded-lg border border-blue-100/50">
                                  {opt && <opt.icon className="w-3 h-3" />}
                                  {opt?.label || id}
                                </span>
                              )
                            })}
                            {formData.amenities.length === 0 && <p className="text-xs text-slate-400 italic">No amenities selected.</p>}
                          </div>
                        </div>

                        <div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-3">Uploaded Images ({imagePreviews.length})</span>
                          <div className="grid grid-cols-3 gap-2">
                            {imagePreviews.map((url, i) => (
                              <img key={i} src={url} className="aspect-[4/3] w-full object-cover rounded-lg border border-slate-100" alt="" />
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-800 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden group">
                    <div className="relative z-10">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center border border-white/10">
                          <ShieldCheck className="w-6 h-6 text-blue-400" />
                        </div>
                        <div>
                          <h4 className="font-bold text-xl">Ready to go live?</h4>
                          <p className="text-slate-400 text-sm">Final review before submission</p>
                        </div>
                      </div>
                      <p className="text-slate-300 text-sm leading-relaxed mb-8 font-medium">
                        Our team will verify your property details and images. This usually takes 1-2 business days. You'll receive an email notification once your listing is approved.
                      </p>
                      <div className="flex flex-col sm:flex-row items-center gap-4">
                        <button 
                          type="submit" disabled={loading}
                          className="w-full sm:w-auto bg-blue-600 text-white font-bold px-10 py-3.5 rounded-xl hover:bg-blue-500 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 shadow-lg shadow-blue-900/20"
                        >
                          {loading ? (
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                          ) : (
                            <>
                              Submit for Review
                              <Send className="w-4 h-4" />
                            </>
                          )}
                        </button>
                        <button 
                          type="button" onClick={() => goToStep(3)}
                          className="flex items-center gap-2 text-slate-500 hover:text-slate-700 font-bold text-xs uppercase tracking-widest transition px-4 py-2 bg-slate-100 rounded-lg hover:bg-slate-200"
                        >
                          <ArrowLeft className="w-4 h-4" />
                          Make Changes
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </main>
      </div>

      <style>{`
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        .leaflet-container { z-index: 1 !important; border-radius: 1.5rem; }
      `}</style>
    </div>
  )
}

export default AddListing

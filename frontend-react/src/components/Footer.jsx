import { Link } from 'react-router-dom'
import { Facebook, Instagram, MessageCircle, MapPin, Mail, Phone } from 'lucide-react'

const Footer = () => {
  return (
    <footer className="mt-16 bg-white/90 backdrop-blur-xl border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-3 mb-3">
              <Link to="/"><img src="/assets/uploads/kabhome.png" style={{ width: '90px', height: 'auto', filter: 'drop-shadow(0 2px 12px rgba(15, 23, 42, 0.2))' }} alt="Kab-Home" /></Link>
              <div>
                <p className="text-xl font-semibold text-slate-900">KAB-Home</p>
                <p className="text-sm text-slate-500">Find your ideal boarding house in Kabankalan City.</p>
              </div>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              A modern property finder for local boarding houses, apartments, and bedspaces.
            </p>
            <div className="flex items-center gap-3 mt-4 text-slate-500">
              <a href="#" className="hover:text-blue-600 transition"><Facebook className="w-5 h-5" /></a>
              <a href="#" className="hover:text-blue-600 transition"><Instagram className="w-5 h-5" /></a>
              <a href="#" className="hover:text-blue-600 transition"><MessageCircle className="w-5 h-5" /></a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold text-slate-900 mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li><Link to="/" className="hover:text-blue-600 transition">Home</Link></li>
              <li><Link to="/map" className="hover:text-blue-600 transition">Map Finder</Link></li>
              <li><Link to="/listings" className="hover:text-blue-600 transition">All Listings</Link></li>
              <li><Link to="/register" className="hover:text-blue-600 transition">List Your Property</Link></li>
            </ul>
          </div>

          {/* Property Types */}
          <div>
            <h4 className="text-lg font-semibold text-slate-900 mb-4">Property Types</h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li><Link to="/listings?type=boarding_house" className="hover:text-blue-600 transition">Boarding Houses</Link></li>
              <li><Link to="/listings?type=apartment" className="hover:text-blue-600 transition">Apartments</Link></li>
              <li><Link to="/listings?type=bedspace" className="hover:text-blue-600 transition">Bedspace</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-lg font-semibold text-slate-900 mb-4">Contact Us</h4>
            <ul className="space-y-3 text-sm text-slate-600">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5 text-blue-600" />
                <span>Kabankalan City, Negros Occidental, Philippines</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-blue-600" />
                <a href="mailto:info@kabhome.com" className="hover:text-blue-700 transition">info@kabhome.com</a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-blue-600" />
                <span>+63 900 000 0000</span>
              </li>
            </ul>
          </div>
        </div>

        <hr className="my-8 border-gray-200" />
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
          <p>&copy; {new Date().getFullYear()} KAB-Home. All rights reserved.</p>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-blue-600" />
            <span>Serving Kabankalan City since 2024</span>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer

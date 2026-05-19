import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X, ChevronDown, LogIn, UserPlus } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const location = useLocation()
  const currentPath = location.pathname
  const { user: currentUser, logout } = useAuth()

  const isActive = (path) => {
    if (path === '/' && currentPath === '/') return true
    return currentPath.startsWith(path) && path !== '/'
  }

  const handleLogout = () => {
    logout()
    setIsUserMenuOpen(false)
    setIsMenuOpen(false)
  }

  return (
    <nav className="bg-white/85 backdrop-blur-xl sticky top-0 z-50 border-b border-gray-200 shadow-sm" style={{ height: '64px' }}>
      <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 text-2xl">
          <img 
            src="/assets/uploads/kabhome.png" 
            alt="Logo"
            style={{ width: '80px', height: 'auto', filter: 'drop-shadow(0 2px 8px rgba(191, 149, 63, 0.4))' }}
          />
          <span className="logo-gold-shimmer">KAB<span className="logo-sub">-HOME</span></span>
        </Link>

        {/* Desktop Nav Links */}
        <div className="hidden md:flex items-center gap-4 font-medium" style={{ fontSize: '20px' }}>
          {[
            { label: 'Home', path: '/' },
            { label: 'Map Finder', path: '/map' },
            { label: 'Browse', path: '/listings' }
          ].map((link) => (
            <Link 
              key={link.path}
              to={link.path} 
              className={`${
                isActive(link.path) 
                  ? 'text-blue-600 bg-blue-50' 
                  : 'text-gray-700 hover:text-blue-600'
              } transition-all duration-300 rounded-xl px-4 py-2`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Auth Buttons */}
        <div className="flex items-center gap-3">
          {currentUser ? (
            <div className="relative group hidden md:block">
              <button 
                className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-blue-600 transition"
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              >
                <div className="w-8 h-8 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center text-blue-600 font-bold text-xs">
                  {(currentUser.fullname || currentUser.name || 'User').substring(0, 2).toUpperCase()}
                </div>
                <span>{(currentUser.fullname || currentUser.name || 'User').split(' ')[0]}</span>
                <ChevronDown className={`w-3 h-3 transition-transform duration-300 ${isUserMenuOpen ? 'rotate-180' : ''}`} />
              </button>
              
              {isUserMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-white/95 backdrop-blur-xl rounded-xl shadow-lg border border-gray-200 py-2 transition-all duration-200">
                  {(currentUser.role === 'landlord' || currentUser.role === 'owner') && (
                    <>
                      <Link to="/dashboard" onClick={() => setIsUserMenuOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700">
                        Dashboard
                      </Link>
                      <Link to="/dashboard/add-listing" onClick={() => setIsUserMenuOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700">
                        Add Listing
                      </Link>
                    </>
                  )}
                  {currentUser.role === 'admin' && (
                    <Link to="/admin" onClick={() => setIsUserMenuOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700">
                      Admin Panel
                    </Link>
                  )}
                  <hr className="my-1 border-gray-200" />
                  <button 
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 text-left"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-3">
              <Link to="/login" className="inline-flex items-center gap-1 text-sm font-medium text-slate-700 hover:text-blue-600 transition-all duration-300 rounded-xl px-4 py-2 border border-slate-200 bg-white/90 shadow-sm">
                <LogIn className="w-4 h-4" /> Login
              </Link>
              <Link to="/register" className="inline-flex items-center gap-1 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-xl px-4 py-2 transition-all duration-300 shadow-sm">
                <UserPlus className="w-4 h-4" /> Register
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden text-gray-700 hover:text-blue-600 p-1"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden absolute top-full left-0 w-full bg-white/95 backdrop-blur-xl border-t border-gray-200 px-4 py-3 space-y-2 shadow-md">
          <Link to="/" onClick={() => setIsMenuOpen(false)} className="block py-2 text-slate-700 hover:text-blue-600 font-medium">Home</Link>
          <Link to="/map" onClick={() => setIsMenuOpen(false)} className="block py-2 text-slate-700 hover:text-blue-600 font-medium">Map Finder</Link>
          <Link to="/listings" onClick={() => setIsMenuOpen(false)} className="block py-2 text-slate-700 hover:text-blue-600 font-medium">Browse Listings</Link>
          
          {currentUser ? (
            <>
              {(currentUser.role === 'landlord' || currentUser.role === 'owner') && (
                <Link to="/dashboard" onClick={() => setIsMenuOpen(false)} className="block py-2 text-slate-700 hover:text-blue-600 font-medium">Dashboard</Link>
              )}
              <button onClick={handleLogout} className="w-full text-left block py-2 text-red-600 font-medium">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setIsMenuOpen(false)} className="block py-2 text-slate-700 hover:text-blue-600 font-medium">Login</Link>
              <Link to="/register" onClick={() => setIsMenuOpen(false)} className="block py-2 text-blue-600 font-semibold">Register Free</Link>
            </>
          )}
        </div>
      )}
    </nav>
  )
}

export default Header

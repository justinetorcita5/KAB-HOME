import { Link, useLocation } from 'react-router-dom'
import { 
  LayoutDashboard, 
  PlusCircle, 
  Layers, 
  Mail, 
  Heart, 
  Settings, 
  ExternalLink, 
  LogOut,
  Building,
  User,
  ShieldCheck,
  Star,
  TrendingUp
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

const DashboardSidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth()
  const location = useLocation()
  
  if (!user) return null

  const initials = user.fullname?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'
  const role = user.role || 'landlord'
  const isLandlord = role === 'landlord' || role === 'owner'
  const isAdmin = role === 'admin'

  const navItems = [
    // Landlord / Admin Main Section
    { label: role === 'admin' ? 'Admin Panel' : 'Main', type: 'label', hidden: !isLandlord && !isAdmin },
    { icon: LayoutDashboard, label: 'Dashboard', path: role === 'admin' ? '/admin' : '/dashboard', id: 'dashboard', hidden: !isLandlord && !isAdmin },
    { icon: PlusCircle, label: 'Add Listing', path: '/dashboard/add-listing', id: 'add-listing', hidden: !isLandlord && !isAdmin },
    { icon: Layers, label: 'My Listings', path: '/dashboard/manage-listings', id: 'manage-listings', hidden: !isLandlord && !isAdmin },
    { icon: Mail, label: 'Inquiries', path: '/dashboard/inquiries', id: 'inquiries', hidden: !isLandlord && !isAdmin },
    
    // Admin Specific
    { icon: Building, label: 'All Listings', path: '/admin/listings', id: 'admin-listings', hidden: !isAdmin },
    { icon: User, label: 'Manage Users', path: '/admin/users', id: 'admin-users', hidden: !isAdmin },
    { icon: Mail, label: 'All Inquiries', path: '/admin/inquiries', id: 'admin-inquiries', hidden: !isAdmin },
    { icon: Star, label: 'All Reviews', path: '/admin/reviews', id: 'admin-reviews', hidden: !isAdmin },
    { icon: TrendingUp, label: 'System Reports', path: '/admin/reports', id: 'admin-reports', hidden: !isAdmin },
    
    // Common Section
    { label: 'Property', type: 'label' },
    { icon: Heart, label: 'Saved Properties', path: '/dashboard/favorites', id: 'favorites' },
    { icon: Settings, label: 'Settings', path: '/dashboard/settings', id: 'settings' },
  ].filter(item => !item.hidden)

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        ></div>
      )}

      {/* Sidebar Container */}
      <aside className={`fixed top-0 left-0 z-50 w-72 h-screen bg-slate-900/90 backdrop-blur-md flex flex-col shadow-2xl transition-transform duration-300 border-r border-white/10 lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        
        {/* User Profile Header */}
        <div className="p-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold text-base shadow-lg shadow-blue-500/25">
                {initials}
              </div>
              <div className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 ${user.is_verified ? 'bg-green-500' : 'bg-gray-400'} rounded-full border-2 border-slate-900`}></div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-white text-base truncate leading-tight">{user.fullname || user.name}</div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-xs text-slate-400 capitalize font-medium">{role}</span>
                {user.is_verified && <ShieldCheck className="w-3 h-3 text-blue-400" />}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 custom-scrollbar">
          {navItems.map((item, idx) => (
            item.type === 'label' ? (
              <div key={idx} className="px-4 py-2 mt-6 mb-1 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                {item.label}
              </div>
            ) : (
              <Link
                key={idx}
                to={item.path}
                onClick={() => window.innerWidth < 1024 && onClose()}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 mb-1 group relative overflow-hidden ${
                  location.pathname === item.path 
                    ? 'bg-white/10 text-white shadow-sm' 
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                {location.pathname === item.path && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500 rounded-r-full"></div>
                )}
                <item.icon className={`w-5 h-5 transition-colors ${location.pathname === item.path ? 'text-blue-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
                <span className={`text-[14px] ${location.pathname === item.path ? 'font-semibold' : 'font-medium'}`}>{item.label}</span>
              </Link>
            )
          ))}
        </nav>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <Link to="/" className="flex-1 flex items-center justify-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition py-2 rounded-lg hover:bg-white/5">
              <ExternalLink className="w-3.5 h-3.5" /> View Site
            </Link>
            <button 
              onClick={logout}
              className="flex-1 flex items-center justify-center gap-2 text-xs font-medium text-rose-400 hover:text-rose-300 transition py-2 rounded-lg hover:bg-rose-500/10"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
          <div className="text-center">
            <div className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">KAB-Home v1.0</div>
          </div>
        </div>
      </aside>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255,255,255,0.1);
          border-radius: 10px;
        }
      `}</style>
    </>
  )
}

export default DashboardSidebar

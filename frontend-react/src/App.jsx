import { Routes, Route, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Home from './pages/Home'
import MapFinder from './pages/MapFinder'
import Listings from './pages/Listings'
import ListingDetail from './pages/ListingDetail'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import AdminDashboard from './pages/AdminDashboard'
import AdminUsers from './pages/AdminUsers'
import AdminListings from './pages/AdminListings'
import AdminReviews from './pages/AdminReviews'
import AdminInquiries from './pages/AdminInquiries'
import AdminReports from './pages/AdminReports'
import AddListing from './pages/AddListing'
import ManageListings from './pages/ManageListings'
import Inquiries from './pages/Inquiries'
import Favorites from './pages/Favorites'
import Settings from './pages/Settings'
import Header from './components/Header'
import Footer from './components/Footer'
import ProtectedRoute from './components/ProtectedRoute'

function App() {
  const location = useLocation()
  const isDashboard = location.pathname.startsWith('/dashboard') || location.pathname.startsWith('/admin')

  useEffect(() => {
    if (isDashboard) {
      document.body.classList.add('dashboard-bg')
    } else {
      document.body.classList.remove('dashboard-bg')
    }
  }, [isDashboard])

  return (
    <div className="min-h-screen flex flex-col">
      {!isDashboard && <Header />}
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/map" element={<MapFinder />} />
          <Route path="/listings" element={<Listings />} />
          <Route path="/listing/:id" element={<ListingDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Dashboard & Admin Protected Routes */}
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['admin']}><AdminUsers /></ProtectedRoute>} />
          <Route path="/admin/listings" element={<ProtectedRoute allowedRoles={['admin']}><AdminListings /></ProtectedRoute>} />
          <Route path="/admin/reviews" element={<ProtectedRoute allowedRoles={['admin']}><AdminReviews /></ProtectedRoute>} />
          <Route path="/admin/inquiries" element={<ProtectedRoute allowedRoles={['admin']}><AdminInquiries /></ProtectedRoute>} />
          <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['admin']}><AdminReports /></ProtectedRoute>} />
          
          <Route path="/dashboard/add-listing" element={<ProtectedRoute allowedRoles={['landlord', 'admin']}><AddListing /></ProtectedRoute>} />
          <Route path="/dashboard/manage-listings" element={<ProtectedRoute allowedRoles={['landlord', 'admin']}><ManageListings /></ProtectedRoute>} />
          <Route path="/dashboard/inquiries" element={<ProtectedRoute><Inquiries /></ProtectedRoute>} />
          <Route path="/dashboard/favorites" element={<ProtectedRoute><Favorites /></ProtectedRoute>} />
          <Route path="/dashboard/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
        </Routes>
      </main>
      {!isDashboard && <Footer />}
    </div>
  )
}

export default App

import { Routes, Route, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Home from './pages/Home'
import MapFinder from './pages/MapFinder'
import Listings from './pages/Listings'
import ListingDetail from './pages/ListingDetail'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import AddListing from './pages/AddListing'
import ManageListings from './pages/ManageListings'
import Inquiries from './pages/Inquiries'
import Favorites from './pages/Favorites'
import Settings from './pages/Settings'
import Header from './components/Header'
import Footer from './components/Footer'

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
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/dashboard/add-listing" element={<AddListing />} />
          <Route path="/dashboard/manage-listings" element={<ManageListings />} />
          <Route path="/dashboard/inquiries" element={<Inquiries />} />
          <Route path="/dashboard/favorites" element={<Favorites />} />
          <Route path="/dashboard/settings" element={<Settings />} />
        </Routes>
      </main>
      {!isDashboard && <Footer />}
    </div>
  )
}

export default App

import { useState } from 'react'
import { 
  FileText, 
  Download, 
  Printer, 
  Users, 
  Building, 
  Mail, 
  ChevronRight,
  Menu,
  AlertCircle,
  Clock,
  ExternalLink
} from 'lucide-react'
import { motion } from 'framer-motion'
import DashboardSidebar from '../components/DashboardSidebar'
import { useAuth } from '../hooks/useAuth'

const AdminReports = () => {
  const { user } = useAuth()
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  if (!user || user.role !== 'admin') {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="text-center p-8 bg-white rounded-[2rem] shadow-xl border border-slate-100 max-w-md">
          <AlertCircle className="w-16 h-16 text-rose-500 mx-auto mb-6" />
          <h1 className="text-2xl font-black text-slate-800 uppercase tracking-tight mb-2">Access Denied</h1>
          <p className="text-slate-500 font-medium mb-8 text-sm">Administrative privileges required.</p>
          <a href="/" className="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white font-black px-8 py-3 rounded-xl text-xs uppercase tracking-widest transition shadow-lg shadow-blue-600/20">Return Home</a>
        </div>
      </div>
    )
  }

  const reports = [
    { 
      id: 'properties', 
      title: 'Property Inventory', 
      desc: 'Complete list of all approved and pending listings with owner details.',
      icon: Building,
      color: 'bg-emerald-500',
      url: '/backend/api/report.php?type=properties'
    },
    { 
      id: 'users', 
      title: 'User Directory', 
      desc: 'Platform-wide user list including landlords, tenants, and status.',
      icon: Users,
      color: 'bg-blue-500',
      url: '/backend/api/report.php?type=users'
    },
    { 
      id: 'inquiries', 
      title: 'Inquiry Analytics', 
      desc: 'Communication logs between tenants and landlords across the platform.',
      icon: Mail,
      color: 'bg-indigo-500',
      url: '/backend/api/report.php?type=inquiries'
    }
  ]

  const openReport = (url) => {
    window.open(url, '_blank')
  }

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-hidden font-sans">
      <DashboardSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      
      <div className="flex-1 flex flex-col min-w-0 lg:ml-72 overflow-y-auto h-screen relative">
        <header className="sticky top-0 z-30 h-20 bg-white/80 backdrop-blur-md border-b border-gray-100 flex items-center justify-between px-8">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden p-2 text-slate-400 hover:text-blue-600 transition">
              <Menu className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-2xl font-black text-slate-800 uppercase tracking-tight">System Reports</h1>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Platform data generation</p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-xl">
            <FileText className="w-4 h-4" />
            <span className="text-[10px] font-black uppercase tracking-widest">Generator Active</span>
          </div>
        </header>

        <main className="p-8 max-w-5xl w-full mx-auto relative z-10">
          <div className="mb-12">
            <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight mb-2">Available Reports</h2>
            <p className="text-slate-500 font-medium text-sm">Select a report type to generate a printable PDF version of the platform data.</p>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {reports.map((report, idx) => (
              <motion.div 
                key={report.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                onClick={() => openReport(report.url)}
                className="group cursor-pointer bg-white/70 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/40 shadow-sm hover:shadow-2xl hover:shadow-slate-900/5 transition-all duration-300 flex items-center gap-8"
              >
                <div className={`w-20 h-20 ${report.color} rounded-3xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                  <report.icon className="w-10 h-10 text-white" />
                </div>
                
                <div className="flex-1">
                  <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight mb-1">{report.title}</h3>
                  <p className="text-sm text-slate-500 font-medium max-w-md">{report.desc}</p>
                  
                  <div className="mt-4 flex items-center gap-4">
                    <div className="flex items-center gap-1.5 text-slate-400">
                      <Clock size={12} />
                      <span className="text-[9px] font-black uppercase tracking-widest">Generated in real-time</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-400">
                      <Printer size={12} />
                      <span className="text-[9px] font-black uppercase tracking-widest">Print-ready PDF</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                    <ExternalLink size={20} />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Help Box */}
          <div className="mt-12 bg-slate-900 rounded-[2.5rem] p-10 text-white relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-bl-[10rem] -mr-16 -mt-16"></div>
            <div className="relative z-10 max-w-2xl">
              <h3 className="text-2xl font-black uppercase tracking-tight mb-4">Exporting Data</h3>
              <p className="text-slate-400 font-medium text-sm leading-relaxed mb-8">
                All reports are generated in a clean, professional HTML format optimized for printing. 
                To save as a PDF, simply click the "Print" button on the report page and select 
                <b> "Save as PDF"</b> as your printer destination.
              </p>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-xl">
                  <CheckCircle2 size={16} className="text-emerald-400" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Verified Data</span>
                </div>
                <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-xl">
                  <CheckCircle2 size={16} className="text-emerald-400" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Secure Export</span>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default AdminReports

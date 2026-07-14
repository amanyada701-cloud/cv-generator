import { NavLink } from 'react-router-dom'
import { FaChartLine, FaFileAlt, FaPalette, FaUser, FaCog, FaUsers, FaDoorOpen, FaHistory, FaBriefcase, FaQuestionCircle } from 'react-icons/fa'
import { useAuth } from '../../context/AuthContext'

export default function Sidebar() {
  const { user, logout } = useAuth()

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: FaChartLine },
    { path: '/builder', label: 'Create Resume', icon: FaFileAlt },
    { path: '/templates', label: 'Templates', icon: FaPalette },
    { path: '/portfolio', label: 'Portfolio Builder', icon: FaBriefcase },
    { path: '/history', label: 'Activity History', icon: FaHistory },
    { path: '/profile', label: 'Profile', icon: FaUser },
    { path: '/settings', label: 'Settings', icon: FaCog },
  ]

  // Only show Admin route to administrative users
  if (user?.role === 'admin' || user?.email === 'admin@example.com') {
    navItems.push({ path: '/admin', label: 'Admin Panel', icon: FaUsers })
  }

  return (
    <aside className="fixed left-0 top-0 z-20 h-full w-64 border-r border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between">
      <div>
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white font-bold">
            CV
          </div>
          <div>
            <h2 className="text-md font-extrabold text-slate-900 leading-none">SmartCV</h2>
            <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mt-1">Workspace</p>
          </div>
        </div>
        
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
                    isActive 
                      ? 'bg-blue-50 text-blue-600' 
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="text-base" />
                {item.label}
              </NavLink>
            )
          })}
        </nav>
      </div>

      <div className="space-y-4">
        <div className="rounded-xl bg-slate-50 p-4 border border-slate-100 text-xs text-slate-500">
          <p className="font-bold text-slate-700 flex items-center gap-1.5"><FaQuestionCircle className="text-blue-600" /> Need Help?</p>
          <p className="mt-1 leading-relaxed">Check our guides or contact support for layouts.</p>
        </div>
        
        <button 
          onClick={logout} 
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-100 hover:bg-red-50 hover:text-red-600 px-4 py-3 text-sm font-bold text-slate-600 transition-all"
        >
          <FaDoorOpen /> Logout
        </button>
      </div>
    </aside>
  )
}

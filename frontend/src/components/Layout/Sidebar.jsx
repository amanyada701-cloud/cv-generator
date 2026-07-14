import { NavLink } from 'react-router-dom'
import { FaChartLine, FaFileAlt, FaPalette, FaUser, FaCog, FaUsers, FaDoorOpen, FaFileDownload, FaRobot, FaBriefcase, FaBookOpen } from 'react-icons/fa'
import { useAuth } from '../../context/AuthContext'

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: FaChartLine },
  { path: '/builder', label: 'Create Resume', icon: FaFileAlt },
  { path: '/templates', label: 'Templates', icon: FaPalette },
  { path: '/portfolio', label: 'Portfolio Builder', icon: FaBriefcase },
  { path: '/profile', label: 'Profile', icon: FaUser },
  { path: '/settings', label: 'Settings', icon: FaCog },
  { path: '/admin', label: 'Admin', icon: FaUsers },
]

export default function Sidebar() {
  const { logout } = useAuth()

  return (
    <aside className="fixed left-0 top-0 z-20 h-full w-64 border-r border-slate-800 bg-slate-950/95 p-6 shadow-xl shadow-slate-950/40 backdrop-blur-xl">
      <div className="mb-8">
        <h2 className="text-2xl font-semibold text-white">SmartCV Studio</h2>
        <p className="mt-2 text-slate-400">AI Resume SaaS</p>
      </div>
      <nav className="space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${isActive ? 'bg-slate-800 text-white' : 'text-slate-400 hover:bg-slate-900 hover:text-white'}`
              }
            >
              <Icon />
              {item.label}
            </NavLink>
          )
        })}
      </nav>
      <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 text-sm text-slate-400">
        <p className="font-semibold text-white">AI Assistant</p>
        <p className="mt-2">Generate summaries, improve bullet points, and craft portfolio-ready content.</p>
      </div>
      <button onClick={logout} className="mt-8 flex w-full items-center justify-center gap-2 rounded-2xl bg-red-500 px-4 py-3 text-sm font-semibold text-white hover:bg-red-400">
        <FaDoorOpen /> Logout
      </button>
    </aside>
  )
}

import { useAuth } from '../../context/AuthContext'
import { FaUserCircle } from 'react-icons/fa'

export default function Topbar() {
  const { user } = useAuth()

  return (
    <header className="fixed right-0 left-64 top-0 z-10 border-b border-slate-200 bg-white/80 px-8 py-4 backdrop-blur">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">Welcome back</p>
          <h1 className="text-lg font-bold text-slate-800">{user?.name || 'Professional'}</h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-blue-50 border border-blue-100 px-3 py-1.5 text-xs font-bold text-blue-600">
            Premium Pro
          </span>
          <FaUserCircle className="text-2xl text-slate-400" />
        </div>
      </div>
    </header>
  )
}

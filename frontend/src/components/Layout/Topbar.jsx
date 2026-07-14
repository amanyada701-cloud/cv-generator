import { useAuth } from '../../context/AuthContext'

export default function Topbar() {
  const { user } = useAuth()

  return (
    <header className="fixed right-0 left-64 top-0 z-10 border-b border-slate-800 bg-slate-950/95 px-6 py-4 backdrop-blur-xl">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.33em] text-slate-400">Welcome back</p>
          <h1 className="text-xl font-semibold text-white">{user?.name || 'User'}</h1>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 px-4 py-2 text-slate-200">Premium account</div>
      </div>
    </header>
  )
}

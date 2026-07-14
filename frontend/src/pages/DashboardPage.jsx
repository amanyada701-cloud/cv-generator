import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { BarChart, Bar, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import api from '../services/api'

export default function DashboardPage() {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadDashboard() {
      try {
        const response = await api.get('/user/dashboard')
        setStats(response)
      } catch (err) {
        setError(err.message)
      }
    }
    loadDashboard()
  }, [])

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/20 backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-sky-400">Welcome back</p>
            <h1 className="mt-3 text-3xl font-semibold text-white">Dashboard</h1>
            <p className="mt-2 text-slate-400">Track resume performance, portfolio views, and analytics in one place.</p>
          </div>
        </div>
      </div>

      {error ? <div className="rounded-2xl border border-rose-800 bg-rose-950/40 p-4 text-rose-200">{error}</div> : null}

      <div className="grid gap-6 xl:grid-cols-4">
        {[
          { label: 'Resume Score', value: stats?.resume_score },
          { label: 'Completion', value: stats ? `${stats.completion_percentage}%` : null },
          { label: 'Total Resumes', value: stats?.total_resumes },
          { label: 'Portfolio Views', value: stats?.portfolio_views },
        ].map((item, index) => (
          <motion.div key={item.label} className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-xl shadow-slate-950/20" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.08 }}>
            <p className="text-sm uppercase tracking-[0.24em] text-slate-400">{item.label}</p>
            <p className="mt-4 text-4xl font-semibold text-white">{item.value ?? '—'}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/20">
          <h2 className="text-xl font-semibold text-white">View Statistics</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.view_statistics || []} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
                <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip wrapperStyle={{ color: '#000' }} />
                <Bar dataKey="views" fill="#38bdf8" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/20">
          <h2 className="text-xl font-semibold text-white">Resume Performance</h2>
          <p className="mt-4 text-slate-300">Use scoring insights to improve ATS compatibility, skills coverage, and clarity.</p>
          <div className="mt-6 space-y-3 text-slate-300">
            <p><strong className="text-white">Resume views:</strong> {stats?.resume_view_events ?? '—'}</p>
            <p><strong className="text-white">Average score:</strong> {stats?.resume_score ?? '—'}</p>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/20">
          <h2 className="text-xl font-semibold text-white">Quick Actions</h2>
          <div className="mt-4 grid gap-3">
            <a href="/builder" className="rounded-2xl bg-sky-500 px-4 py-3 text-center text-sm font-semibold text-slate-950">Create Resume</a>
            <a href="/templates" className="rounded-2xl border border-slate-700 px-4 py-3 text-center text-sm text-slate-200">Browse Templates</a>
            <a href="/portfolio" className="rounded-2xl border border-slate-700 px-4 py-3 text-center text-sm text-slate-200">Build Portfolio</a>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/20">
          <h2 className="text-xl font-semibold text-white">Recent Resumes</h2>
          <div className="mt-4 space-y-3 text-slate-300">
            {stats?.recent_resumes?.length ? stats.recent_resumes.map((resume) => (
              <div key={resume.id} className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
                <p className="font-semibold text-white">{resume.title}</p>
                <p className="text-sm text-slate-400">Updated recently • Score {resume.score}</p>
              </div>
            )) : <p>No recent resume activity.</p>}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/20">
          <h2 className="text-xl font-semibold text-white">AI Assistant</h2>
          <p className="mt-3 text-slate-400">Generate summaries, improve project descriptions, and polish your accomplishments for a stronger resume story.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <span className="rounded-full border border-slate-700 px-3 py-2 text-sm text-slate-300">Generate Summary</span>
            <span className="rounded-full border border-slate-700 px-3 py-2 text-sm text-slate-300">Improve Experience</span>
            <span className="rounded-full border border-slate-700 px-3 py-2 text-sm text-slate-300">Generate Cover Letter</span>
          </div>
        </div>
      </div>
    </div>
  )
}

import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { BarChart, Bar, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import api from '../services/api'
import { FaFileInvoice, FaPalette, FaBriefcase, FaChartBar, FaWandMagicSparkles, FaFolderOpen, FaArrowRight } from 'react-icons/fa6'
import { Link } from 'react-router-dom'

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
    <div className="space-y-8 pb-12">
      {/* Title Header Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-slate-400 font-extrabold">Workspace Overview</p>
            <h1 className="mt-2 text-3xl font-extrabold text-slate-900">Resume Console</h1>
            <p className="mt-2 text-slate-600">Track resume compatibility scores, portfolio view statistics, and export logs in real time.</p>
          </div>
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      {/* Metrics Cards */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Resume ATS Score', value: stats?.resume_score ?? '—', color: 'border-l-blue-600' },
          { label: 'Completion Progress', value: stats ? `${stats.completion_percentage}%` : '—', color: 'border-l-emerald-500' },
          { label: 'Total Resumes', value: stats?.total_resumes ?? '0', color: 'border-l-amber-500' },
          { label: 'Portfolio Views', value: stats?.portfolio_views ?? '0', color: 'border-l-indigo-600' },
        ].map((item, index) => (
          <motion.div 
            key={item.label} 
            className={`rounded-2xl border border-slate-200 border-l-4 ${item.color} bg-white p-6 shadow-sm`}
            initial={{ opacity: 0, y: 15 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: index * 0.05 }}
          >
            <p className="text-xs uppercase tracking-wider text-slate-400 font-bold">{item.label}</p>
            <p className="mt-3 text-3xl font-extrabold text-slate-800">{item.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Main Analytics Layout */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* View Statistics Chart */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-6">
            <FaChartBar className="text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900">Portfolio View History</h2>
          </div>
          <div className="h-64">
            {stats?.view_statistics?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.view_statistics} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
                  <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
                  <Tooltip cursor={{ fill: 'rgba(37, 99, 235, 0.05)' }} wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="views" fill="#2563EB" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                No view event statistics recorded yet
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions Shortcuts */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 mb-4">Quick Navigation</h2>
            <p className="text-sm text-slate-500 mb-6">Jump directly into resume crafting or profile configurations.</p>
          </div>
          <div className="space-y-3">
            <Link to="/builder" className="flex items-center justify-between rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-700 transition shadow-md shadow-blue-100">
              <span className="flex items-center gap-2"><FaFileInvoice /> Create Resume</span>
              <FaArrowRight />
            </Link>
            <Link to="/templates" className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 transition bg-white">
              <span className="flex items-center gap-2"><FaPalette className="text-slate-400" /> Browse Templates</span>
              <FaArrowRight className="text-slate-400" />
            </Link>
            <Link to="/portfolio" className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 transition bg-white">
              <span className="flex items-center gap-2"><FaBriefcase className="text-slate-400" /> Build Portfolio</span>
              <FaArrowRight className="text-slate-400" />
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Resumes & AI Tools */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Recent Resumes Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <FaFolderOpen className="text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900">Recent Resumes</h2>
          </div>
          <div className="space-y-3">
            {stats?.recent_resumes?.length ? (
              stats.recent_resumes.map((resume) => (
                <div key={resume.id} className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-4 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-slate-900">{resume.title}</p>
                    <p className="text-xs text-slate-400 mt-1">Recruiter compatible • Score: {resume.score}</p>
                  </div>
                  <Link to={`/builder?id=${resume.id}`} className="text-xs font-bold text-blue-600 hover:underline">
                    Edit Resume
                  </Link>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500 py-4">No recent resume activity. Create one to get started!</p>
            )}
          </div>
        </div>

        {/* AI Assistant Toolkit */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <FaWandMagicSparkles className="text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900">AI Assistant</h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed mb-6">
            Access our integrated LLM tools to optimize summary keywords, refine experience descriptions, or draft matching cover letters.
          </p>
          <div className="flex flex-wrap gap-2.5">
            {['Refine Summary', 'Improve Experience', 'Bullet Points Builder', 'Cover Letter'].map((tool) => (
              <span key={tool} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm cursor-pointer hover:bg-slate-50 transition">
                {tool}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

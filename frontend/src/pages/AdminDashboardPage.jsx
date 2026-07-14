import { useEffect, useState } from 'react'
import api from '../services/api'

export default function AdminDashboardPage() {
  const [analytics, setAnalytics] = useState(null)

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const response = await api.get('/admin/analytics')
        setAnalytics(response)
      } catch (err) {
        console.error(err)
      }
    }

    loadAnalytics()
  }, [])

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/20">
        <h1 className="text-2xl font-semibold text-white">Admin Dashboard</h1>
        <p className="mt-2 text-slate-400">Monitor platform usage, review analytics, and check recent platform activity.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-3xl border border-slate-800 bg-slate-950/90 p-6 text-slate-200">
          <h2 className="text-xl font-semibold text-white">Total Users</h2>
          <p className="mt-4 text-3xl font-semibold text-white">{analytics?.total_users ?? '—'}</p>
        </div>
        <div className="rounded-3xl border border-slate-800 bg-slate-950/90 p-6 text-slate-200">
          <h2 className="text-xl font-semibold text-white">Total Resumes</h2>
          <p className="mt-4 text-3xl font-semibold text-white">{analytics?.total_resumes ?? '—'}</p>
        </div>
        <div className="rounded-3xl border border-slate-800 bg-slate-950/90 p-6 text-slate-200">
          <h2 className="text-xl font-semibold text-white">Portfolio Views</h2>
          <p className="mt-4 text-3xl font-semibold text-white">{analytics?.portfolio_views ?? '—'}</p>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/20">
        <h2 className="text-xl font-semibold text-white">Most Used Template</h2>
        <p className="mt-4 text-slate-300">{analytics?.most_used_template ?? 'No data yet'}</p>
      </div>

      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/20">
        <h2 className="text-xl font-semibold text-white">Recent Activity Logs</h2>
        <div className="mt-4 space-y-3 text-slate-300">
          {analytics?.recent_activity_logs?.length ? analytics.recent_activity_logs.map((log) => (
            <div key={log.id} className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
              <p className="font-semibold text-white">{log.action}</p>
              <p className="text-sm text-slate-400">{new Date(log.created_at).toLocaleString()}</p>
            </div>
          )) : <p className="text-slate-400">No recent logs available.</p>}
        </div>
      </div>
    </div>
  )
}

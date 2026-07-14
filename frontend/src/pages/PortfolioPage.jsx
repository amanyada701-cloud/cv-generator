import { useEffect, useState } from 'react'
import api from '../services/api'
import { useNotifications } from '../context/NotificationContext'

export default function PortfolioPage() {
  const [publicUrl, setPublicUrl] = useState(null)
  const [viewCount, setViewCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const { showNotification } = useNotifications()

  useEffect(() => {
    async function loadPortfolio() {
      try {
        const response = await api.get('/user/portfolio')
        setPublicUrl(response.public_url)
        setViewCount(response.view_count)
      } catch (error) {
        console.error(error)
        showNotification('Unable to load portfolio data', 'error')
      } finally {
        setLoading(false)
      }
    }
    loadPortfolio()
  }, [showNotification])

  async function createPortfolio() {
    try {
      const response = await api.post('/user/portfolio')
      setPublicUrl(response.public_url)
      setViewCount(response.view_count)
      showNotification('Portfolio created successfully', 'success')
    } catch (error) {
      console.error(error)
      showNotification('Failed to create portfolio', 'error')
    }
  }

  function copyLink() {
    if (!publicUrl) return
    const link = `${window.location.origin}/portfolio/${publicUrl}`
    navigator.clipboard.writeText(link)
    showNotification('Portfolio URL copied to clipboard', 'success')
  }

  if (loading) {
    return <div className="text-slate-300">Loading portfolio settings...</div>
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/20">
        <h1 className="text-2xl font-semibold text-white">Public Portfolio</h1>
        <p className="mt-2 text-slate-400">Create a sharable portfolio page for your career story, skills, and projects.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-3xl border border-slate-800 bg-slate-950/90 p-6 text-slate-200">
          <h2 className="text-xl font-semibold text-white">Portfolio status</h2>
          <p className="mt-3 text-slate-400">Your public portfolio lets employers see your latest resume and work samples with a clean, shareable page.</p>
          {publicUrl ? (
            <div className="mt-6 space-y-4">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <p className="text-sm text-slate-500">Published URL</p>
                <div className="mt-2 break-all text-sm text-slate-200">{window.location.origin}/portfolio/{publicUrl}</div>
              </div>
              <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <div>
                  <p className="text-sm text-slate-500">Views</p>
                  <p className="text-xl font-semibold text-white">{viewCount}</p>
                </div>
                <div className="h-8 w-px bg-slate-800" />
                <div>
                  <p className="text-sm text-slate-500">Status</p>
                  <p className="text-sm font-semibold text-emerald-400">Live</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <button onClick={copyLink} className="rounded-2xl bg-sky-500 px-4 py-3 text-sm font-semibold text-slate-950">Copy link</button>
                <a href={`/portfolio/${publicUrl}`} target="_blank" rel="noreferrer" className="rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-slate-200">Open portfolio</a>
              </div>
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
              <p className="text-sm text-slate-400">No portfolio page generated yet.</p>
              <button onClick={createPortfolio} className="mt-4 rounded-2xl bg-sky-500 px-4 py-3 text-sm font-semibold text-slate-950">Generate portfolio</button>
            </div>
          )}
        </div>
        <div className="rounded-3xl border border-slate-800 bg-slate-950/90 p-6 text-slate-200">
          <h2 className="text-xl font-semibold text-white">Why publish?</h2>
          <ul className="mt-4 space-y-3 text-slate-400">
            <li>• Share a professional career summary with recruiters.</li>
            <li>• Track public view counts for your resume.</li>
            <li>• Support automated portfolio previews for hiring teams.</li>
          </ul>
          <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 text-sm text-slate-300">
            Make sure your highlight reel, skills, and projects are current before sharing the link.
          </div>
        </div>
      </div>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../services/api'

export default function PublicPortfolioPage() {
  const { publicUrl } = useParams()
  const [portfolio, setPortfolio] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function loadPortfolio() {
      try {
        const response = await api.get(`/public/portfolio/${publicUrl}`)
        setPortfolio(response)
      } catch (err) {
        setError(err.message)
      }
    }

    loadPortfolio()
  }, [publicUrl])

  if (error) {
    return <div className="text-red-400">{error}</div>
  }

  if (!portfolio || !portfolio.user) {
    return <div className="text-slate-300">Loading portfolio...</div>
  }

  return (
    <div className="space-y-8 rounded-3xl border border-slate-800 bg-slate-950 p-8 text-slate-200 shadow-2xl shadow-slate-950/20">
      <div className="rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 p-6">
        <p className="text-sm uppercase tracking-[0.3em] text-sky-400">Public portfolio</p>
        <h1 className="mt-3 text-4xl font-semibold text-white">{portfolio.user.name}</h1>
        <p className="mt-4 max-w-2xl text-slate-400">{portfolio.resume.summary}</p>
      </div>
      <section>
        <h2 className="text-2xl font-semibold text-white">Skills</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          {portfolio.resume.skills.map((skill) => (
            <span key={skill} className="rounded-full border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-slate-200">{skill}</span>
          ))}
        </div>
      </section>
      <section>
        <h2 className="text-2xl font-semibold text-white">Experience</h2>
        <div className="mt-4 space-y-4">
          {portfolio.resume.experience.map((item, index) => (
            <div key={index} className="rounded-3xl border border-slate-800 bg-slate-900 p-4">
              <p className="font-semibold text-white">{item.position} at {item.company}</p>
              <p className="text-sm text-slate-400">{item.duration}</p>
              <p className="mt-2 text-slate-300">{item.description}</p>
            </div>
          ))}
        </div>
      </section>
      <section>
        <h2 className="text-2xl font-semibold text-white">Projects</h2>
        <div className="mt-4 space-y-4">
          {portfolio.resume.projects.map((item, index) => (
            <div key={index} className="rounded-3xl border border-slate-800 bg-slate-900 p-4">
              <p className="font-semibold text-white">{item.title}</p>
              <p className="text-sm text-slate-400">{item.technologies}</p>
              <p className="mt-2 text-slate-300">{item.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

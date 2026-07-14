import { useEffect, useState } from 'react'
import api from '../services/api'

export default function ProfilePage() {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await api.get('/user/profile')
        setProfile(response)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [])

  if (loading) {
    return <div className="text-slate-300">Loading profile...</div>
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/20">
        <h1 className="text-2xl font-semibold text-white">Profile</h1>
        <p className="mt-2 text-slate-400">Update your personal information, social links, and profile picture.</p>
      </div>
      {error ? (
        <div className="rounded-3xl border border-rose-800 bg-rose-950/40 p-6 text-rose-200">{error}</div>
      ) : null}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-800 bg-slate-950/90 p-6 text-slate-200">
          <h2 className="text-xl font-semibold text-white">Account Details</h2>
          <div className="mt-4 space-y-4 text-slate-300">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Email</p>
              <p className="mt-1">{profile?.email || '—'}</p>
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Full name</p>
              <p className="mt-1">{profile?.name || '—'}</p>
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Joined</p>
              <p className="mt-1">{profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : '—'}</p>
            </div>
          </div>
        </div>
        <div className="rounded-3xl border border-slate-800 bg-slate-950/90 p-6 text-slate-200">
          <h2 className="text-xl font-semibold text-white">Profile Strength</h2>
          <p className="mt-4 text-slate-400">Complete your profile to improve resume recommendations and portfolio visibility.</p>
        </div>
      </div>
    </div>
  )
}

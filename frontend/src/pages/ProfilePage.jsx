import { useEffect, useState } from 'react'
import api from '../services/api'
import { useNotifications } from '../context/NotificationContext'
import { FaUserCircle, FaCalendarAlt, FaEnvelope, FaUser, FaLock, FaTrashAlt, FaChartLine, FaShieldAlt } from 'react-icons/fa'

export default function ProfilePage() {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { showNotification } = useNotifications()

  // Password state
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [updatingPassword, setUpdatingPassword] = useState(false)

  // Settings state
  const [nameInput, setNameInput] = useState('')
  const [avatarInput, setAvatarInput] = useState('')
  const [updatingProfile, setUpdatingProfile] = useState(false)

  useEffect(() => {
    loadProfile()
  }, [])

  async function loadProfile() {
    try {
      const response = await api.get('/user/profile')
      setProfile(response)
      setNameInput(response.name || '')
      setAvatarInput(response.profile_image || '')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleUpdateProfile(e) {
    e.preventDefault()
    setUpdatingProfile(true)
    try {
      await api.put('/user/profile', { name: nameInput, profile_image: avatarInput })
      showNotification('Profile updated successfully', 'success')
      loadProfile()
    } catch (err) {
      showNotification(err.message || 'Failed to update profile', 'error')
    } finally {
      setUpdatingProfile(false)
    }
  }

  async function handlePasswordChange(e) {
    e.preventDefault()
    setUpdatingPassword(true)
    try {
      await api.post('/user/change-password', { old_password: oldPassword, new_password: newPassword })
      showNotification('Password updated successfully', 'success')
      setOldPassword('')
      setNewPassword('')
    } catch (err) {
      showNotification(err.message || 'Failed to update password', 'error')
    } finally {
      setUpdatingPassword(false)
    }
  }

  async function handleDeleteAccount() {
    if (!window.confirm('WARNING: Are you absolutely sure you want to permanently delete your account? This action cannot be undone.')) return
    try {
      await api.delete('/user/account')
      showNotification('Account deleted successfully', 'success')
      localStorage.clear()
      window.location.href = '/'
    } catch (err) {
      showNotification('Failed to delete account', 'error')
    }
  }

  if (loading) {
    return <div className="text-slate-500 text-sm">Loading user context profile...</div>
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-extrabold text-slate-900">User Profile</h1>
        <p className="mt-2 text-slate-600">Manage your credentials, notification toggles, password updates, and security logs.</p>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Profile Card & Info */}
        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm text-center">
            <div className="flex justify-center mb-4">
              {profile?.profile_image ? (
                <img src={profile.profile_image} alt="Avatar" className="h-20 w-20 rounded-full object-cover border-2 border-blue-100" />
              ) : (
                <FaUserCircle className="h-20 w-20 text-slate-300" />
              )}
            </div>
            <h2 className="text-lg font-bold text-slate-900">{profile?.name || 'Professional User'}</h2>
            <p className="text-xs text-slate-400 font-medium mt-1 uppercase tracking-wider">{profile?.email}</p>
            
            <div className="mt-6 border-t border-slate-100 pt-6 space-y-4 text-left text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <FaCalendarAlt className="text-slate-400" />
                <span>Joined: {profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : '—'}</span>
              </div>
              <div className="flex items-center gap-2">
                <FaShieldAlt className="text-slate-400" />
                <span>Status: Authenticated (Active)</span>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100">
              <button 
                onClick={handleDeleteAccount}
                className="w-full rounded-xl border border-red-200 text-red-600 hover:bg-red-50 py-2.5 text-xs font-bold transition"
              >
                <FaTrashAlt className="inline mr-1.5" /> Delete Account
              </button>
            </div>
          </div>
        </div>

        {/* Update Account & Password */}
        <div className="lg:col-span-8 space-y-6">
          {/* General Details Update */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
              <FaUser className="text-blue-600" /> General Profile Settings
            </h3>
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Display Name</label>
                  <input
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="mt-1 block w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-100"
                    placeholder="Full name"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Profile Image URL</label>
                  <input
                    value={avatarInput}
                    onChange={(e) => setAvatarInput(e.target.value)}
                    className="mt-1 block w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-100"
                    placeholder="https://example.com/avatar.jpg"
                  />
                </div>
              </div>
              <button 
                type="submit" 
                disabled={updatingProfile}
                className="rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-2.5 text-xs font-bold text-white shadow-sm"
              >
                {updatingProfile ? 'Saving...' : 'Update Info'}
              </button>
            </form>
          </div>

          {/* Change Password */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
              <FaLock className="text-blue-600" /> Update Password
            </h3>
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Current Password</label>
                  <input
                    type="password"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    className="mt-1 block w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-100"
                    placeholder="••••••••"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">New Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="mt-1 block w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-100"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>
              <button 
                type="submit" 
                disabled={updatingPassword}
                className="rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-2.5 text-xs font-bold text-white shadow-sm"
              >
                {updatingPassword ? 'Updating...' : 'Change Password'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

import { useEffect, useState } from 'react'
import api from '../services/api'
import { useNotifications } from '../context/NotificationContext'
import { FaUsers, FaFileAlt, FaEye, FaShieldAlt, FaTrashAlt, FaSearch, FaUserTag, FaClock } from 'react-icons/fa'

export default function AdminDashboardPage() {
  const [analytics, setAnalytics] = useState(null)
  const [users, setUsers] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const { showNotification } = useNotifications()

  useEffect(() => {
    loadAdminData()
  }, [])

  async function loadAdminData() {
    try {
      const stats = await api.get('/admin/analytics')
      setAnalytics(stats)
      const userList = await api.get('/admin/users')
      setUsers(userList || [])
    } catch (err) {
      console.error(err)
      showNotification('Unauthorized or failed to load administrative data', 'error')
    }
  }

  async function handleChangeRole(userId, currentRole) {
    const nextRole = currentRole === 'admin' ? 'user' : currentRole === 'user' ? 'suspended' : 'user'
    try {
      await api.put(`/admin/users/${userId}/role`, { role: nextRole })
      showNotification(`User role updated to ${nextRole}`, 'success')
      loadAdminData()
    } catch (err) {
      showNotification('Failed to change user role', 'error')
    }
  }

  async function handleDeleteUser(userId) {
    if (!window.confirm('Are you sure you want to permanently delete this user?')) return
    try {
      await api.delete(`/admin/users/${userId}`)
      showNotification('User deleted successfully', 'success')
      loadAdminData()
    } catch (err) {
      showNotification('Failed to delete user', 'error')
    }
  }

  const filteredUsers = users.filter(user => 
    (user.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (user.email || '').toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-8 pb-12">
      {/* Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-extrabold text-slate-900">Admin Console</h1>
        <p className="mt-2 text-slate-600">Track platform statistics, oversee active profiles, and manage system operations.</p>
      </div>

      {/* Metrics Cards */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Accounts', value: analytics?.total_users ?? '0', icon: <FaUsers className="text-blue-600" /> },
          { label: 'Total Resumes', value: analytics?.total_resumes ?? '0', icon: <FaFileAlt className="text-blue-600" /> },
          { label: 'Portfolio Views', value: analytics?.portfolio_views ?? '0', icon: <FaEye className="text-blue-600" /> },
          { label: 'Top Template', value: analytics?.most_used_template ?? '—', icon: <FaShieldAlt className="text-blue-600" /> },
        ].map((item, idx) => (
          <div key={idx} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400 font-bold">{item.label}</p>
              <p className="mt-2 text-2xl font-extrabold text-slate-800">{item.value}</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center">
              {item.icon}
            </div>
          </div>
        ))}
      </div>

      {/* User Management Section */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-slate-900">User Management</h2>
          <div className="relative w-full sm:w-72">
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-100"
              placeholder="Search user databases..."
            />
            <FaSearch className="absolute left-3.5 top-3 text-slate-400 text-xs" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-[#F8FAFC] text-[10px] uppercase font-bold text-slate-400">
                <th className="px-4 py-3">User Details</th>
                <th className="px-4 py-3">Date Registered</th>
                <th className="px-4 py-3">Status / Role</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredUsers.length ? (
                filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/50">
                    <td className="px-4 py-3">
                      <p className="font-bold text-slate-900">{u.name}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{u.email}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center rounded-full bg-blue-50 px-2 py-1 text-[10px] font-bold text-blue-700 border border-blue-100 uppercase">
                        {u.role || 'user'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                      <button 
                        onClick={() => handleChangeRole(u.id, u.role)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 hover:bg-slate-50 px-2.5 py-1.5 text-[10px] font-bold text-slate-600"
                      >
                        <FaUserTag /> Toggle Role
                      </button>
                      <button 
                        onClick={() => handleDeleteUser(u.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 hover:bg-red-50 px-2.5 py-1.5 text-[10px] font-bold text-red-600"
                      >
                        <FaTrashAlt /> Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-4 py-8 text-center text-slate-400">
                    No matching users found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent activity timeline */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 mb-6">Recent System Audit logs</h2>
        <div className="space-y-4">
          {analytics?.recent_activity_logs?.length ? (
            analytics.recent_activity_logs.map((log) => (
              <div key={log.id} className="flex items-start gap-4 text-xs">
                <div className="h-8 w-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 mt-0.5">
                  <FaClock />
                </div>
                <div>
                  <p className="font-bold text-slate-950 capitalize">{log.action}</p>
                  <p className="text-slate-500 mt-1 leading-relaxed">{log.details || 'System event triggered'}</p>
                  <p className="text-[10px] text-slate-400 mt-1">{new Date(log.created_at).toLocaleString()}</p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-xs text-slate-400">No activity logged in this session.</p>
          )}
        </div>
      </div>
    </div>
  )
}

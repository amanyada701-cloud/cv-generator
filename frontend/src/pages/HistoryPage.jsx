import { useEffect, useState } from 'react'
import api from '../services/api'
import { useNotifications } from '../context/NotificationContext'
import { FaHistory, FaSearch, FaTrashAlt, FaClock, FaCheckCircle, FaLaptop, FaChevronLeft, FaChevronRight } from 'react-icons/fa'

export default function HistoryPage() {
  const [logs, setLogs] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [filterAction, setFilterAction] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 8
  const { showNotification } = useNotifications()

  useEffect(() => {
    loadLogs()
  }, [])

  async function loadLogs() {
    try {
      const response = await api.get('/user/activity-logs')
      setLogs(response || [])
    } catch (err) {
      console.error(err)
    }
  }

  async function handleClearHistory() {
    if (!window.confirm('Are you sure you want to permanently delete your activity history?')) return
    try {
      await api.delete('/user/activity-logs')
      setLogs([])
      showNotification('Activity history cleared successfully', 'success')
    } catch (err) {
      showNotification('Failed to clear activity history', 'error')
    }
  }

  const filteredLogs = logs.filter(log => {
    const matchesSearch = (log.action || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
                         (log.details || '').toLowerCase().includes(searchQuery.toLowerCase())
    const matchesFilter = filterAction === 'All' || (log.action || '').toLowerCase().includes(filterAction.toLowerCase())
    return matchesSearch && matchesFilter
  })

  // Pagination
  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage)
  const paginatedLogs = filteredLogs.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  return (
    <div className="space-y-8 pb-12">
      {/* Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Activity History</h1>
          <p className="mt-2 text-slate-600">Review security logs, version snapshots, export operations, and account changes.</p>
        </div>
        <button
          onClick={handleClearHistory}
          disabled={!logs.length}
          className="inline-flex items-center gap-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 px-4 py-2.5 text-xs font-bold transition-all disabled:opacity-50"
        >
          <FaTrashAlt /> Clear History
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex gap-1.5 overflow-x-auto pb-2 scrollbar-none">
          {['All', 'Login', 'Resume', 'Export', 'Profile', 'Version'].map((filter) => (
            <button
              key={filter}
              onClick={() => { setFilterAction(filter); setCurrentPage(1) }}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                filterAction === filter 
                  ? 'bg-blue-600 text-white shadow-sm' 
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-80">
          <input
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1) }}
            className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-100"
            placeholder="Search operations history..."
          />
          <FaSearch className="absolute left-3.5 top-3.5 text-slate-400 text-xs" />
        </div>
      </div>

      {/* History table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-100 bg-[#F8FAFC] text-[10px] uppercase font-bold text-slate-400">
              <th className="px-6 py-4">Timestamp</th>
              <th className="px-6 py-4">Action</th>
              <th className="px-6 py-4">Details</th>
              <th className="px-6 py-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700 text-xs">
            {paginatedLogs.length ? (
              paginatedLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/50">
                  <td className="px-6 py-4 whitespace-nowrap text-slate-500 font-medium">
                    <span className="flex items-center gap-1.5"><FaClock className="text-slate-400" /> {new Date(log.created_at).toLocaleString()}</span>
                  </td>
                  <td className="px-6 py-4 font-bold text-slate-900 capitalize">
                    {log.action}
                  </td>
                  <td className="px-6 py-4 text-slate-500 max-w-xs truncate">
                    {log.details || '—'}
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-1 text-[10px] font-bold text-green-700 border border-green-100">
                      <FaCheckCircle className="text-[8px]" /> Success
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="px-6 py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-3">
                    <FaHistory className="text-slate-300 text-3xl" />
                    <p>No activity logs recorded matches your filters</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Pagination controls */}
        {totalPages > 1 && (
          <div className="border-t border-slate-100 px-6 py-4 flex items-center justify-between">
            <span className="text-xs text-slate-500">Page {currentPage} of {totalPages}</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-50 transition"
              >
                <FaChevronLeft className="text-xs text-slate-600" />
              </button>
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-50 transition"
              >
                <FaChevronRight className="text-xs text-slate-600" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

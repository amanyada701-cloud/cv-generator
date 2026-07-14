import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useNotifications } from '../context/NotificationContext'
import { FaHeart, FaSearch, FaPalette } from 'react-icons/fa'

export default function TemplatesPage() {
  const navigate = useNavigate()
  const { showNotification } = useNotifications()
  const [selectedTemplate, setSelectedTemplate] = useState(() => localStorage.getItem('selected_resume_template') || 'modern')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const [favorites, setFavorites] = useState(['modern', 'ats'])

  const templates = [
    { name: 'Modern Elegant', style: 'modern', category: 'Modern', detail: 'Clean layout with blue accents and balanced typography.', accent: 'from-blue-500 to-cyan-500' },
    { name: 'Professional Consul', style: 'professional', category: 'Professional', detail: 'Traditional corporate styling with classic sidebars.', accent: 'from-slate-700 to-slate-900' },
    { name: 'Creative Designer', style: 'creative', category: 'Creative', detail: 'Unique column structure with warm palette settings.', accent: 'from-pink-500 to-rose-500' },
    { name: 'Academic CV', style: 'academic', category: 'Academic', detail: 'Structured spacing ideal for bibliography details.', accent: 'from-emerald-500 to-teal-600' },
    { name: 'Minimalist Clean', style: 'minimal', category: 'Minimal', detail: 'Sleek, high whitespace design focusing on hierarchy.', accent: 'from-slate-300 to-slate-400' },
    { name: 'Corporate Leader', style: 'corporate', category: 'Corporate', detail: 'Bold headlines perfect for leadership portfolios.', accent: 'from-blue-900 to-indigo-950' },
    { name: 'ATS Scanner Friendly', style: 'ats', category: 'ATS Friendly', detail: 'Zero columns, optimized tags for parser compatibility.', accent: 'from-gray-600 to-slate-800' },
  ]

  function handleUseTemplate(style) {
    setSelectedTemplate(style)
    localStorage.setItem('selected_resume_template', style)
    showNotification('Template set successfully.', 'success')
    navigate('/builder')
  }

  function toggleFavorite(style) {
    if (favorites.includes(style)) {
      setFavorites(prev => prev.filter(f => f !== style))
      showNotification('Removed from favorites', 'info')
    } else {
      setFavorites(prev => [...prev, style])
      showNotification('Added to favorites', 'success')
    }
  }

  const categories = ['All', 'Professional', 'Modern', 'Creative', 'Minimal', 'Corporate', 'Academic', 'ATS Friendly']

  const filteredTemplates = templates.filter(t => {
    const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase()) || t.detail.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = activeCategory === 'All' || t.category === activeCategory
    return matchesSearch && matchesCategory
  })

  return (
    <div className="space-y-8 pb-12">
      {/* Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-extrabold text-slate-900">Resume Templates</h1>
        <p className="mt-2 text-slate-600">Select a layout designed by recruiters to showcase your skills and experience.</p>
      </div>

      {/* Filter and Search controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Categories */}
        <div className="flex gap-1.5 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`rounded-xl px-4 py-2 text-xs font-bold whitespace-nowrap transition-all ${
                activeCategory === cat 
                  ? 'bg-blue-600 text-white shadow-sm' 
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full md:w-80">
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-100"
            placeholder="Search templates..."
          />
          <FaSearch className="absolute left-3.5 top-3.5 text-slate-400 text-xs" />
        </div>
      </div>

      {/* Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {filteredTemplates.map((template) => {
          const isSelected = selectedTemplate === template.style
          const isFav = favorites.includes(template.style)
          return (
            <div 
              key={template.style} 
              className={`group rounded-2xl border bg-white p-5 shadow-sm transition hover:shadow-md relative flex flex-col justify-between ${
                isSelected ? 'border-blue-500 ring-2 ring-blue-100' : 'border-slate-200'
              }`}
            >
              {/* Favorite Button */}
              <button 
                onClick={() => toggleFavorite(template.style)}
                className={`absolute top-8 right-8 z-10 p-2 rounded-xl transition-all ${
                  isFav ? 'bg-rose-50 text-rose-500' : 'bg-slate-100/50 text-slate-400 hover:bg-slate-100'
                }`}
              >
                <FaHeart className="text-xs" />
              </button>

              <div>
                <div className={`h-40 rounded-xl bg-gradient-to-br ${template.accent} flex items-center justify-center font-bold text-white/50 text-sm`}>
                  {template.category}
                </div>
                
                <div className="mt-4 flex items-center gap-1.5">
                  <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-500">
                    {template.category}
                  </span>
                  {isSelected && (
                    <span className="rounded-full bg-blue-50 px-2 py-1 text-[10px] font-bold text-blue-600">
                      Active Selection
                    </span>
                  )}
                </div>

                <h2 className="mt-3 text-base font-bold text-slate-900">{template.name}</h2>
                <p className="mt-1 text-xs text-slate-500 leading-relaxed">{template.detail}</p>
              </div>

              <button 
                onClick={() => handleUseTemplate(template.style)} 
                className={`mt-6 w-full rounded-xl py-2.5 text-xs font-bold transition-all ${
                  isSelected 
                    ? 'bg-blue-50 text-blue-600 border border-blue-100' 
                    : 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm'
                }`}
              >
                {isSelected ? 'Active Template' : 'Use Template'}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useNotifications } from '../context/NotificationContext'

export default function TemplatesPage() {
  const navigate = useNavigate()
  const { showNotification } = useNotifications()
  const [selectedTemplate, setSelectedTemplate] = useState('modern')

  const templates = [
    { name: 'Modern', style: 'modern', detail: 'Clean, premium, and ideal for tech and product roles.', accent: 'from-sky-500 to-cyan-400' },
    { name: 'Professional', style: 'professional', detail: 'Balanced layout for corporate and consulting teams.', accent: 'from-indigo-500 to-violet-500' },
    { name: 'Executive', style: 'executive', detail: 'Leadership-first design for senior professionals.', accent: 'from-amber-500 to-orange-500' },
    { name: 'Creative', style: 'creative', detail: 'Bold visuals for designers and creative teams.', accent: 'from-fuchsia-500 to-pink-500' },
    { name: 'Academic', style: 'academic', detail: 'Structured layout for researchers and educators.', accent: 'from-emerald-500 to-teal-500' },
    { name: 'Minimal', style: 'minimal', detail: 'Simple, refined styling for modern resumes.', accent: 'from-slate-400 to-slate-600' },
    { name: 'Corporate', style: 'corporate', detail: 'Traditional and polished for business roles.', accent: 'from-blue-700 to-slate-800' },
    { name: 'Developer', style: 'developer', detail: 'Tech-focused layout with emphasis on product work.', accent: 'from-lime-500 to-green-600' },
    { name: 'Designer', style: 'designer', detail: 'Visual-first design for creative portfolios.', accent: 'from-rose-500 to-red-500' },
    { name: 'Elegant', style: 'elegant', detail: 'Sophisticated presentation for executive-facing roles.', accent: 'from-purple-600 to-violet-700' },
  ]

  function handleUseTemplate(style) {
    setSelectedTemplate(style)
    localStorage.setItem('selected_resume_template', style)
    showNotification('Template selected. You can now use it in the builder.', 'success')
    navigate('/builder')
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/20">
        <h1 className="text-2xl font-semibold text-white">Resume Templates</h1>
        <p className="mt-2 text-slate-400">Select a polished base template to build your resume faster, whether you are applying for a corporate role, a creative team, or a technical product position.</p>
      </div>
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-5">
        {templates.map((template) => {
          const isSelected = selectedTemplate === template.style
          return (
            <div key={template.style} className={`rounded-3xl border p-6 shadow-xl shadow-slate-950/20 ${isSelected ? 'border-sky-500 bg-slate-950/95' : 'border-slate-800 bg-slate-950/90'}`}>
              <div className={`h-28 rounded-2xl border border-slate-800 bg-gradient-to-br ${template.accent}`} />
              <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-3">
                <div className="h-2 w-20 rounded-full bg-white/80" />
                <div className="mt-2 h-2 w-24 rounded-full bg-white/50" />
                <div className="mt-2 h-2 w-16 rounded-full bg-white/30" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-white">{template.name}</h2>
              <p className="mt-3 text-sm text-slate-400">{template.detail}</p>
              <button onClick={() => handleUseTemplate(template.style)} className="mt-6 rounded-2xl bg-sky-500 px-4 py-3 text-sm font-semibold text-slate-950">
                {isSelected ? 'Selected' : 'Use Template'}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

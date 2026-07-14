import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../services/api'
import { useNotifications } from '../context/NotificationContext'
import { FaFileInvoice, FaFilePdf, FaEnvelope, FaQrcode, FaSearch, FaHistory, FaCheckCircle, FaTrashAlt, FaClone, FaSave, FaPlus, FaTimes, FaUndo, FaRedo, FaSearchPlus, FaSearchMinus } from 'react-icons/fa'

const emptySection = { degree: '', institution: '', gpa: '', year: '' }
const emptyExperience = { company: '', position: '', duration: '', description: '' }
const emptyProject = { title: '', description: '', technologies: '' }

export default function ResumeBuilderPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialId = searchParams.get('id')

  const [resumeId, setResumeId] = useState(initialId)
  const [resumeTitle, setResumeTitle] = useState('')
  const [fullName, setFullName] = useState('')
  const [emailAddress, setEmailAddress] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [location, setLocation] = useState('')
  const [template, setTemplate] = useState(() => localStorage.getItem('selected_resume_template') || 'modern')
  const [summary, setSummary] = useState('')
  const [education, setEducation] = useState([{ ...emptySection }])
  const [experience, setExperience] = useState([{ ...emptyExperience }])
  const [skills, setSkills] = useState([])
  const [projects, setProjects] = useState([{ ...emptyProject }])
  const [certifications, setCertifications] = useState([])
  
  const [skillInput, setSkillInput] = useState('')
  const [certInput, setCertInput] = useState('')
  const [lastSavedAt, setLastSavedAt] = useState(null)
  const [analysis, setAnalysis] = useState(null)
  const [versions, setVersions] = useState([])
  const [statusMessage, setStatusMessage] = useState('Draft')
  const [recipientEmail, setRecipientEmail] = useState('')
  const [exportFormat, setExportFormat] = useState('pdf')
  const [atsField, setAtsField] = useState('software')
  const [atsReport, setAtsReport] = useState(null)
  
  // Tabs for Builder Form Left Side
  const [activeTab, setActiveTab] = useState('personal')
  const [zoomLevel, setZoomLevel] = useState(100)

  const content = useMemo(() => ({
    title: resumeTitle,
    full_name: fullName,
    email: emailAddress,
    phone: phoneNumber,
    location,
    summary,
    education: education.filter((item) => item.degree || item.institution),
    experience: experience.filter((item) => item.company || item.position),
    skills,
    projects: projects.filter((item) => item.title),
    certifications,
  }), [resumeTitle, fullName, emailAddress, phoneNumber, location, summary, education, experience, skills, projects, certifications])

  const hasDraftContent = useMemo(() => {
    return (
      resumeTitle.trim() ||
      fullName.trim() ||
      emailAddress.trim() ||
      phoneNumber.trim() ||
      location.trim() ||
      summary.trim() ||
      education.some((item) => item.degree || item.institution) ||
      experience.some((item) => item.company || item.position) ||
      skills.length > 0 ||
      projects.some((item) => item.title) ||
      certifications.length > 0
    )
  }, [resumeTitle, fullName, emailAddress, phoneNumber, location, summary, education, experience, skills, projects, certifications])

  const { showNotification } = useNotifications()

  // Load resume if editing
  useEffect(() => {
    async function loadResume() {
      if (!initialId) return
      try {
        setStatusMessage('Loading...')
        const res = await api.get(`/resumes/${initialId}`)
        setResumeId(res.id)
        setResumeTitle(res.title || '')
        setTemplate(res.template || 'modern')
        setSummary(res.summary || '')
        if (res.content) {
          setFullName(res.content.full_name || '')
          setEmailAddress(res.content.email || '')
          setPhoneNumber(res.content.phone || '')
          setLocation(res.content.location || '')
        }
        if (res.education && res.education.length) {
          setEducation(res.education.map(e => ({ degree: e.degree, institution: e.institution, gpa: e.gpa || '', year: e.year || '' })))
        }
        if (res.experience && res.experience.length) {
          setExperience(res.experience.map(e => ({ company: e.company, position: e.position, duration: e.duration || '', description: e.description || '' })))
        }
        if (res.skills && res.skills.length) {
          setSkills(res.skills)
        }
        if (res.projects && res.projects.length) {
          setProjects(res.projects.map(p => ({ title: p.title, description: p.description || '', technologies: p.technologies || '' })))
        }
        if (res.certifications && res.certifications.length) {
          setCertifications(res.certifications.map(c => ({ certificate_name: c.certificate_name, organization: c.organization || '', date: c.date || '' })))
        }
        setStatusMessage('Ready')
      } catch (err) {
        showNotification('Failed to load resume details', 'error')
      }
    }
    loadResume()
  }, [initialId])

  useEffect(() => {
    const interval = setInterval(() => {
      if (hasDraftContent) {
        handleAutoSave()
      }
    }, 30000)
    return () => clearInterval(interval)
  }, [hasDraftContent, resumeId, content, template])

  useEffect(() => {
    if (resumeId) {
      loadVersions()
      refreshAnalysis()
    }
  }, [resumeId])

  async function handleAutoSave() {
    try {
      setStatusMessage('Saving...')
      let currentResumeId = resumeId
      if (!currentResumeId) {
        const response = await api.post('/resumes', {
          title: resumeTitle || 'Untitled Resume',
          template,
          summary,
          content,
        })
        currentResumeId = response.id
        setResumeId(currentResumeId)
        setSearchParams({ id: currentResumeId })
      }

      const autosaveResponse = await api.post(`/resumes/${currentResumeId}/autosave`, {
        title: resumeTitle || 'Untitled Resume',
        template,
        summary,
        content,
      })
      setLastSavedAt(autosaveResponse.last_saved_at)
      setStatusMessage('Auto saved')
      refreshAnalysis()
      return currentResumeId
    } catch (error) {
      console.error(error)
      setStatusMessage('Auto save failed')
      return null
    }
  }

  async function refreshAnalysis() {
    if (!resumeId) return
    try {
      const analytics = await api.post(`/resumes/${resumeId}/score`, { content })
      setAnalysis(analytics)
    } catch (error) {
      console.error(error)
    }
  }

  async function loadVersions() {
    if (!resumeId) return
    try {
      const items = await api.get(`/resumes/${resumeId}/versions`)
      setVersions(items)
    } catch (error) {
      console.error(error)
    }
  }

  async function handleSaveVersion() {
    if (!resumeId) return
    try {
      await api.post(`/resumes/${resumeId}/versions`, { name: `Snapshot ${new Date().toLocaleString()}` })
      loadVersions()
      showNotification('Snapshot saved', 'success')
    } catch (error) {
      console.error(error)
    }
  }

  async function handleRestoreVersion(versionId) {
    if (!resumeId) return
    try {
      await api.post(`/resumes/${resumeId}/versions/${versionId}/restore`)
      setStatusMessage('Version restored')
      refreshAnalysis()
      showNotification('Snapshot restored successfully', 'success')
      window.location.reload()
    } catch (error) {
      console.error(error)
    }
  }

  async function handleDuplicateResume() {
    if (!resumeId) return
    try {
      const response = await api.post(`/resumes/${resumeId}/duplicate`, {})
      setResumeId(response.id)
      setSearchParams({ id: response.id })
      setStatusMessage('Resume duplicated')
      showNotification('Resume duplicated successfully', 'success')
      loadVersions()
    } catch (error) {
      console.error(error)
      showNotification('Failed to duplicate resume', 'error')
    }
  }

  async function handleDeleteResume() {
    if (!resumeId) return
    try {
      await api.delete(`/resumes/${resumeId}`)
      setResumeId(null)
      setSearchParams({})
      setVersions([])
      setLastSavedAt(null)
      setResumeTitle('')
      setFullName('')
      setEmailAddress('')
      setPhoneNumber('')
      setLocation('')
      setSummary('')
      setEducation([{ ...emptySection }])
      setExperience([{ ...emptyExperience }])
      setSkills([])
      setProjects([{ ...emptyProject }])
      setCertifications([])
      setStatusMessage('Resume deleted')
      showNotification('Resume deleted successfully', 'success')
    } catch (error) {
      console.error(error)
      showNotification('Failed to delete resume', 'error')
    }
  }

  async function handleEmailResume() {
    const targetResumeId = resumeId || (await handleAutoSave())
    if (!targetResumeId) {
      showNotification('Please save your resume before emailing it', 'error')
      return
    }
    if (!recipientEmail.trim()) {
      showNotification('Enter a recipient email address', 'error')
      return
    }

    try {
      await api.post(`/resumes/${targetResumeId}/export`, {
        html: null,
        email: recipientEmail,
        download: false,
        content,
      })
      showNotification('Resume emailed successfully', 'success')
    } catch (error) {
      console.error(error)
      showNotification('Failed to email resume', 'error')
    }
  }

  function downloadBlobFile(blob, filename) {
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.style.display = 'none'
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 100)
  }

  async function handleExport() {
    const targetResumeId = resumeId || (await handleAutoSave())
    if (!targetResumeId) return

    try {
      const { blob, filename } = await api.downloadPost(`/resumes/${targetResumeId}/export`, {
        html: null,
        content,
        format: exportFormat,
      })
      downloadBlobFile(blob, filename || `${resumeTitle || 'resume'}.${exportFormat}`)
      showNotification(`Resume downloaded as ${exportFormat.toUpperCase()}`, 'success')
    } catch (error) {
      console.error(error)
      showNotification('Export failed', 'error')
    }
  }

  async function handleGenerateQr() {
    if (!resumeId) {
      showNotification('Please save your resume before generating a QR code', 'error')
      return
    }

    try {
      const { blob } = await api.download(`/resumes/${resumeId}/qr`)
      downloadBlobFile(blob, 'resume-qr.png')
      showNotification('QR code downloaded', 'success')
    } catch (error) {
      console.error(error)
      showNotification('Failed to generate QR code', 'error')
    }
  }

  async function handleRunAtsCheck() {
    const targetResumeId = resumeId || (await handleAutoSave())
    if (!targetResumeId) return

    try {
      const report = await api.post(`/resumes/${targetResumeId}/ats`, { content, field: atsField })
      setAtsReport(report)
      showNotification('ATS check completed', 'success')
    } catch (error) {
      console.error(error)
      showNotification('ATS check failed', 'error')
    }
  }

  function updateArrayItem(setter, index, key, value) {
    setter((items) => items.map((item, idx) => (idx === index ? { ...item, [key]: value } : item)))
  }

  return (
    <div className="space-y-6 pb-20">
      {/* Title block */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Interactive Resume Builder</h1>
          <p className="text-xs text-slate-500 mt-1">Design, test, and save snapshot states for your professional credentials.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-700">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-pulse" /> {statusMessage}
            </span>
            {lastSavedAt && (
              <p className="text-[10px] text-slate-400 mt-1">Saved: {new Date(lastSavedAt).toLocaleTimeString()}</p>
            )}
          </div>
          <button
            onClick={handleAutoSave}
            className="flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2.5 text-xs font-bold text-white transition-all shadow-md shadow-blue-100"
          >
            <FaSave /> Save Draft
          </button>
          <button
            onClick={handleDeleteResume}
            disabled={!resumeId}
            className="rounded-xl border border-red-200 text-red-600 hover:bg-red-50 px-3 py-2.5 text-xs font-bold disabled:opacity-50 transition-all"
          >
            <FaTrashAlt />
          </button>
        </div>
      </div>

      {/* Main split viewport layout */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Left Side: Navigation tabs & stepper forms */}
        <div className="xl:col-span-7 space-y-6">
          {/* Stepper Tabs */}
          <div className="flex border-b border-slate-200 overflow-x-auto gap-2 scrollbar-none">
            {[
              { id: 'personal', label: 'Personal' },
              { id: 'summary', label: 'Summary' },
              { id: 'experience', label: 'Experience' },
              { id: 'education', label: 'Education' },
              { id: 'projects', label: 'Projects' },
              { id: 'skills', label: 'Skills & Certs' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`border-b-2 px-4 py-3 text-xs font-bold whitespace-nowrap transition-all ${
                  activeTab === tab.id 
                    ? 'border-blue-600 text-blue-600' 
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Form Content Wrapper */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm min-h-[400px]">
            {activeTab === 'personal' && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2 mb-4">Personal Details</h3>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Resume Title</label>
                  <input
                    value={resumeTitle}
                    onChange={(e) => setResumeTitle(e.target.value)}
                    className="mt-1 block w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-100"
                    placeholder="Software Engineer Resume"
                  />
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase">Full Name</label>
                    <input
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="mt-1 block w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-100"
                      placeholder="Jane Doe"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase">Email Address</label>
                    <input
                      value={emailAddress}
                      onChange={(e) => setEmailAddress(e.target.value)}
                      className="mt-1 block w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-100"
                      placeholder="jane@example.com"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase">Phone Number</label>
                    <input
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className="mt-1 block w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-100"
                      placeholder="+1-555-0199"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase">Location</label>
                    <input
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="mt-1 block w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-100"
                      placeholder="New York, USA"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'summary' && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2 mb-4">Professional Summary</h3>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Executive Summary</label>
                  <textarea
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    rows={6}
                    className="mt-1 block w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-100"
                    placeholder="Write a brief professional summary focusing on your technical achievements..."
                  />
                </div>
              </div>
            )}

            {activeTab === 'experience' && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2 mb-4">Work Experience</h3>
                {experience.map((item, index) => (
                  <div key={index} className="space-y-3 rounded-xl border border-slate-200 p-4 relative">
                    <button 
                      onClick={() => setExperience(prev => prev.filter((_, idx) => idx !== index))}
                      className="absolute top-4 right-4 text-slate-400 hover:text-red-500"
                    >
                      <FaTimes />
                    </button>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        value={item.company}
                        onChange={(e) => updateArrayItem(setExperience, index, 'company', e.target.value)}
                        className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900"
                        placeholder="Company"
                      />
                      <input
                        value={item.position}
                        onChange={(e) => updateArrayItem(setExperience, index, 'position', e.target.value)}
                        className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900"
                        placeholder="Position"
                      />
                      <input
                        value={item.duration}
                        onChange={(e) => updateArrayItem(setExperience, index, 'duration', e.target.value)}
                        className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900"
                        placeholder="Duration (e.g. 2022 - Present)"
                      />
                    </div>
                    <textarea
                      value={item.description}
                      onChange={(e) => updateArrayItem(setExperience, index, 'description', e.target.value)}
                      rows={3}
                      className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900"
                      placeholder="Duties and accomplishments..."
                    />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setExperience((prev) => [...prev, { ...emptyExperience }])}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <FaPlus /> Add Work Experience
                </button>
              </div>
            )}

            {activeTab === 'education' && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2 mb-4">Academic Background</h3>
                {education.map((item, index) => (
                  <div key={index} className="space-y-3 rounded-xl border border-slate-200 p-4 relative">
                    <button 
                      onClick={() => setEducation(prev => prev.filter((_, idx) => idx !== index))}
                      className="absolute top-4 right-4 text-slate-400 hover:text-red-500"
                    >
                      <FaTimes />
                    </button>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        value={item.degree}
                        onChange={(e) => updateArrayItem(setEducation, index, 'degree', e.target.value)}
                        className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900"
                        placeholder="Degree / Certificate"
                      />
                      <input
                        value={item.institution}
                        onChange={(e) => updateArrayItem(setEducation, index, 'institution', e.target.value)}
                        className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900"
                        placeholder="Institution"
                      />
                      <input
                        value={item.gpa}
                        onChange={(e) => updateArrayItem(setEducation, index, 'gpa', e.target.value)}
                        className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900"
                        placeholder="GPA (optional)"
                      />
                      <input
                        value={item.year}
                        onChange={(e) => updateArrayItem(setEducation, index, 'year', e.target.value)}
                        className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900"
                        placeholder="Year"
                      />
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setEducation((prev) => [...prev, { ...emptySection }])}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <FaPlus /> Add Education
                </button>
              </div>
            )}

            {activeTab === 'projects' && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2 mb-4">Personal Projects</h3>
                {projects.map((project, index) => (
                  <div key={index} className="space-y-3 rounded-xl border border-slate-200 p-4 relative">
                    <button 
                      onClick={() => setProjects(prev => prev.filter((_, idx) => idx !== index))}
                      className="absolute top-4 right-4 text-slate-400 hover:text-red-500"
                    >
                      <FaTimes />
                    </button>
                    <input
                      value={project.title}
                      onChange={(e) => updateArrayItem(setProjects, index, 'title', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900"
                      placeholder="Project Title"
                    />
                    <input
                      value={project.technologies}
                      onChange={(e) => updateArrayItem(setProjects, index, 'technologies', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900"
                      placeholder="Technologies Used"
                    />
                    <textarea
                      value={project.description}
                      onChange={(e) => updateArrayItem(setProjects, index, 'description', e.target.value)}
                      rows={3}
                      className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900"
                      placeholder="Description of architecture and achievements..."
                    />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setProjects((prev) => [...prev, { ...emptyProject }])}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <FaPlus /> Add Project
                </button>
              </div>
            )}

            {activeTab === 'skills' && (
              <div className="space-y-6">
                {/* Skills Block */}
                <div>
                  <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2 mb-4">Core Skills</h3>
                  <div className="flex gap-2">
                    <input
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-100"
                      placeholder="e.g. React, Python"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!skillInput.trim()) return
                        setSkills((prev) => [...prev, skillInput.trim()])
                        setSkillInput('')
                      }}
                      className="rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-xs font-bold text-white"
                    >
                      Add
                    </button>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {skills.map((skill, index) => (
                      <span 
                        key={skill + index} 
                        className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700"
                      >
                        {skill}
                        <button 
                          onClick={() => setSkills((prev) => prev.filter((_, idx) => idx !== index))}
                          className="text-slate-400 hover:text-red-500"
                        >
                          <FaTimes />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Certifications Block */}
                <div>
                  <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2 mb-4">Certifications</h3>
                  <div className="space-y-4">
                    {certifications.map((cert, index) => (
                      <div key={index} className="rounded-xl border border-slate-200 p-4 flex items-center justify-between">
                        <div>
                          <p className="font-bold text-slate-800 text-sm">{cert.certificate_name || 'Unnamed Cert'}</p>
                          <p className="text-xs text-slate-400 mt-1">{cert.organization}</p>
                        </div>
                        <button 
                          onClick={() => setCertifications((prev) => prev.filter((_, idx) => idx !== index))}
                          className="text-slate-400 hover:text-red-500"
                        >
                          <FaTrashAlt />
                        </button>
                      </div>
                    ))}
                    <div className="flex gap-2">
                      <input
                        value={certInput}
                        onChange={(e) => setCertInput(e.target.value)}
                        className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-100"
                        placeholder="Add certificate name"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!certInput.trim()) return
                          setCertifications((prev) => [...prev, { certificate_name: certInput.trim(), organization: 'AWS/Google' }])
                          setCertInput('')
                        }}
                        className="rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-xs font-bold text-white"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Live preview simulation with page, zoom, and exports */}
        <div className="xl:col-span-5 space-y-6">
          {/* Quick preview card controls */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="text-sm font-extrabold text-slate-900 uppercase">Live Preview Canvas</h2>
              <div className="flex items-center gap-1.5 bg-slate-100 rounded-lg p-1">
                <button 
                  onClick={() => setZoomLevel(prev => Math.max(70, prev - 10))}
                  className="p-1.5 hover:bg-white rounded text-slate-500"
                  title="Zoom Out"
                >
                  <FaSearchMinus />
                </button>
                <span className="text-[10px] font-bold text-slate-500 px-1">{zoomLevel}%</span>
                <button 
                  onClick={() => setZoomLevel(prev => Math.min(130, prev + 10))}
                  className="p-1.5 hover:bg-white rounded text-slate-500"
                  title="Zoom In"
                >
                  <FaSearchPlus />
                </button>
              </div>
            </div>

            {/* Template & Styling Panel */}
            <div className="grid gap-3 sm:grid-cols-2 mb-6">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">Layout Template</label>
                <select
                  value={template}
                  onChange={(e) => setTemplate(e.target.value)}
                  className="mt-1 block w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 bg-white"
                >
                  <option value="modern">Modern Elegant</option>
                  <option value="corporate">Corporate Business</option>
                  <option value="minimal">Minimalist Layout</option>
                  <option value="creative">Creative Portfolio</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">Score Analysis</label>
                <div className="mt-2.5 flex items-center gap-2">
                  <div className="flex-1 bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div 
                      className="bg-blue-600 h-full transition-all duration-300"
                      style={{ width: `${analysis?.completion_percentage ?? 0}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold text-blue-600 leading-none">{analysis?.score ?? 0} pts</span>
                </div>
              </div>
            </div>

            {/* Simulated resume paper */}
            <div className="border border-slate-200 rounded-xl overflow-hidden shadow-inner bg-slate-50 p-4 flex justify-center">
              <div 
                className="bg-white border border-slate-300 p-6 shadow-md transition-all duration-200"
                style={{ 
                  width: '100%', 
                  maxWidth: '380px', 
                  minHeight: '480px',
                  transform: `scale(${zoomLevel / 100})`,
                  transformOrigin: 'top center'
                }}
              >
                {/* Paper Content mockup */}
                <div className="text-left font-serif space-y-4">
                  <div className="text-center">
                    <h3 className="text-sm font-bold tracking-tight text-slate-950 uppercase">{fullName || 'Yadav Kumar'}</h3>
                    <p className="text-[10px] text-slate-500 mt-1">{emailAddress || 'yadavshrestha108@gmail.com'} • {phoneNumber || '9800000000'} • {location || 'ktm'}</p>
                  </div>
                  <hr className="border-slate-200" />
                  {summary && (
                    <div>
                      <h4 className="text-[9px] font-bold uppercase tracking-wider text-slate-400 mb-1">Summary</h4>
                      <p className="text-[10px] text-slate-600 leading-relaxed font-sans">{summary}</p>
                    </div>
                  )}
                  {experience.length > 0 && experience.some(e => e.company) && (
                    <div>
                      <h4 className="text-[9px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Experience</h4>
                      {experience.filter(e => e.company).map((exp, idx) => (
                        <div key={idx} className="mb-2 text-[10px]">
                          <div className="flex justify-between font-sans">
                            <span className="font-bold text-slate-800">{exp.position}</span>
                            <span className="text-slate-400">{exp.duration}</span>
                          </div>
                          <p className="text-slate-500 text-[9px] font-sans">{exp.company}</p>
                          <p className="text-slate-600 mt-0.5 text-[9px] font-sans leading-relaxed">{exp.description}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Quick actions Panel */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h3 className="text-xs font-extrabold text-slate-900 uppercase">Export & Distribution</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <select
                value={exportFormat}
                onChange={(e) => setExportFormat(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs text-slate-700 bg-white"
              >
                <option value="pdf">PDF File</option>
                <option value="docx">Word Document</option>
                <option value="html">HTML Code</option>
                <option value="txt">Plain Text</option>
                <option value="json">Structured JSON</option>
              </select>
              <button 
                onClick={handleExport} 
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700 bg-white"
              >
                <FaFilePdf className="text-red-500" /> Download
              </button>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={handleGenerateQr} 
                className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-600"
              >
                <FaQrcode /> QR Code
              </button>
              <button 
                onClick={handleSaveVersion}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-600"
              >
                <FaHistory /> Take Snapshot
              </button>
            </div>

            {/* Email dispatch */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <label className="block text-[10px] font-bold text-slate-400 uppercase">Dispatch via Email</label>
              <div className="flex gap-2">
                <input
                  type="email"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  placeholder="recipient@example.com"
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
                />
                <button 
                  onClick={handleEmailResume} 
                  className="rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2 text-xs font-bold text-white flex items-center gap-1"
                >
                  <FaEnvelope /> Send
                </button>
              </div>
            </div>
          </div>

          {/* ATS Analyzer Panel */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h3 className="text-xs font-extrabold text-slate-900 uppercase">ATS Compatibility Check</h3>
            <div className="flex gap-2">
              <select
                value={atsField}
                onChange={(e) => setAtsField(e.target.value)}
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700 bg-white"
              >
                <option value="software">Software Engineering</option>
                <option value="design">Product Design</option>
                <option value="marketing">Digital Marketing</option>
                <option value="data">Data Science</option>
              </select>
              <button 
                onClick={handleRunAtsCheck} 
                className="rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-bold text-white shadow-sm"
              >
                Analyze
              </button>
            </div>
            
            {atsReport && (
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500 font-semibold">Match Score</span>
                  <span className="text-sm font-bold text-blue-600">{atsReport.ats_score}%</span>
                </div>
                <div className="text-xs text-slate-600">
                  {atsReport.missing_keywords?.length ? (
                    <div>
                      <p className="font-bold text-slate-700">Missing Keywords:</p>
                      <p className="mt-1 text-slate-500">{atsReport.missing_keywords.join(', ')}</p>
                    </div>
                  ) : (
                    <p className="text-green-600">✓ Keywords perfectly matching candidate requirements</p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Snapshot timelines */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h3 className="text-xs font-extrabold text-slate-900 uppercase">Saved snapshots timeline</h3>
            <div className="space-y-3">
              {versions.length ? (
                versions.map((ver) => (
                  <div key={ver.id} className="rounded-xl bg-slate-50 border border-slate-100 p-3 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-slate-800">{ver.name}</p>
                      <p className="text-[10px] text-slate-400 mt-1">{new Date(ver.created_at).toLocaleString()}</p>
                    </div>
                    <button 
                      onClick={() => handleRestoreVersion(ver.id)} 
                      className="rounded-lg border border-slate-200 hover:bg-white px-2.5 py-1.5 text-[10px] font-bold text-slate-600"
                    >
                      Restore
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400">No snapshot timelines captured yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

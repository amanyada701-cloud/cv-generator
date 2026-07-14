import { useEffect, useMemo, useState } from 'react'
import api from '../services/api'
import { useNotifications } from '../context/NotificationContext'

const emptySection = { degree: '', institution: '', gpa: '', year: '' }
const emptyExperience = { company: '', position: '', duration: '', description: '' }
const emptyProject = { title: '', description: '', technologies: '' }

export default function ResumeBuilderPage() {
  const [resumeId, setResumeId] = useState(null)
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
  const [atsField, setAtsField] = useState('software')
  const [atsReport, setAtsReport] = useState(null)
  const { showNotification } = useNotifications()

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
      showNotification('Auto save failed', 'error')
      return null
    }
  }

  async function refreshAnalysis() {
    if (!resumeId) {
      return
    }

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
    } catch (error) {
      console.error(error)
    }
  }

  async function handleDuplicateResume() {
    if (!resumeId) return
    try {
      const response = await api.post(`/resumes/${resumeId}/duplicate`, {})
      setResumeId(response.id)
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
      setVersions([])
      setLastSavedAt(null)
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

  async function handleExportPdf() {
    const targetResumeId = resumeId || (await handleAutoSave())
    if (!targetResumeId) return
    try {
      const { blob, filename } = await api.downloadPost(`/resumes/${targetResumeId}/export`, { html: null, content })
      if (!blob || blob.size === 0) {
        throw new Error('The server returned an empty PDF response')
      }

      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename || `${resumeTitle || 'resume'}.pdf`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
      showNotification('Resume downloaded as PDF', 'success')
    } catch (error) {
      console.error(error)
      showNotification(error.message || 'Failed to download resume', 'error')
    }
  }

  async function handleGenerateQr() {
    if (!resumeId) {
      showNotification('Please save your resume before generating a QR code', 'error')
      return
    }

    try {
      const blob = await api.download(`/resumes/${resumeId}/qr`)
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'resume-qr.png'
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
      showNotification('QR code downloaded', 'success')
    } catch (error) {
      console.error(error)
      showNotification('Failed to generate QR code', 'error')
    }
  }

  async function handleRunAtsCheck() {
    if (!resumeId) {
      showNotification('Save your resume before running ATS checks', 'error')
      return
    }

    try {
      const report = await api.post(`/resumes/${resumeId}/ats`, { content, field: atsField })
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
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/20">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-white">Resume Builder</h1>
            <p className="mt-2 text-slate-400">Build multiple versions of your resume with autosave, score analysis, and version history.</p>
          </div>
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={handleDeleteResume}
              disabled={!resumeId}
              className="rounded-2xl bg-rose-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-400 disabled:opacity-50"
            >
              Delete Resume
            </button>
            <div className="rounded-3xl bg-slate-950/90 px-4 py-3 text-slate-200">
              <p className="text-sm">{statusMessage}</p>
              {lastSavedAt && <p className="text-xs text-slate-500">Last saved {new Date(lastSavedAt).toLocaleTimeString()}</p>}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
        <section className="space-y-6">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/20">
            <label className="block text-slate-300">Resume Title</label>
            <input
              value={resumeTitle}
              onChange={(e) => setResumeTitle(e.target.value)}
              className="mt-3 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-sky-500"
              placeholder="Software Developer Resume"
            />
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
                placeholder="Full name"
              />
              <input
                value={emailAddress}
                onChange={(e) => setEmailAddress(e.target.value)}
                className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
                placeholder="Email address"
              />
              <input
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
                placeholder="Phone number"
              />
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
                placeholder="Location"
              />
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/20">
            <label className="block text-slate-300">Template</label>
            <select
              value={template}
              onChange={(e) => setTemplate(e.target.value)}
              className="mt-3 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-sky-500"
            >
              <option value="modern">Modern Professional</option>
              <option value="corporate">Corporate</option>
              <option value="minimal">Minimal</option>
              <option value="creative">Creative Portfolio</option>
            </select>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/20">
            <label className="block text-slate-300">Professional Summary</label>
            <textarea
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              rows={5}
              className="mt-3 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-sky-500"
              placeholder="Write a concise summary that highlights your strengths and impact."
            />
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/20">
            <h2 className="text-xl font-semibold text-white">Education</h2>
            <div className="mt-4 space-y-4">
              {education.map((item, index) => (
                <div key={index} className="grid gap-3 sm:grid-cols-2">
                  <input
                    value={item.degree}
                    onChange={(e) => updateArrayItem(setEducation, index, 'degree', e.target.value)}
                    className="rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
                    placeholder="Degree"
                  />
                  <input
                    value={item.institution}
                    onChange={(e) => updateArrayItem(setEducation, index, 'institution', e.target.value)}
                    className="rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
                    placeholder="Institution"
                  />
                  <input
                    value={item.gpa}
                    onChange={(e) => updateArrayItem(setEducation, index, 'gpa', e.target.value)}
                    className="rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
                    placeholder="GPA"
                  />
                  <input
                    value={item.year}
                    onChange={(e) => updateArrayItem(setEducation, index, 'year', e.target.value)}
                    className="rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
                    placeholder="Year"
                  />
                </div>
              ))}
              <button
                type="button"
                onClick={() => setEducation((prev) => [...prev, { ...emptySection }])}
                className="rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-200"
              >
                Add Education
              </button>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/20">
            <h2 className="text-xl font-semibold text-white">Experience</h2>
            <div className="mt-4 space-y-4">
              {experience.map((item, index) => (
                <div key={index} className="space-y-3 rounded-2xl border border-slate-800 bg-slate-950 p-4">
                  <input
                    value={item.company}
                    onChange={(e) => updateArrayItem(setExperience, index, 'company', e.target.value)}
                    className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
                    placeholder="Company"
                  />
                  <input
                    value={item.position}
                    onChange={(e) => updateArrayItem(setExperience, index, 'position', e.target.value)}
                    className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
                    placeholder="Position"
                  />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      value={item.duration}
                      onChange={(e) => updateArrayItem(setExperience, index, 'duration', e.target.value)}
                      className="rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
                      placeholder="Duration"
                    />
                    <input
                      value={item.description}
                      onChange={(e) => updateArrayItem(setExperience, index, 'description', e.target.value)}
                      className="rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
                      placeholder="Description"
                    />
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setExperience((prev) => [...prev, { ...emptyExperience }])}
                className="rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-200"
              >
                Add Experience
              </button>
            </div>
          </div>
        </section>

        <aside className="space-y-6">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/20">
            <h2 className="text-xl font-semibold text-white">Resume Health</h2>
            <div className="mt-5 space-y-4 text-slate-300">
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Score</p>
                <p className="mt-2 text-4xl font-semibold text-white">{analysis?.score ?? '—'}</p>
              </div>
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Completion</p>
                <p className="mt-2 text-2xl font-semibold text-white">{analysis?.completion_percentage ? `${analysis.completion_percentage}%` : '—'}</p>
              </div>
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Missing Sections</p>
                <div className="mt-2 space-y-2">
                  {analysis?.missing_sections?.length ? analysis.missing_sections.map((item) => (
                    <p key={item} className="rounded-2xl bg-slate-950/80 px-3 py-2 text-sm text-slate-200">{item}</p>
                  )) : <p className="text-sm text-slate-400">No critical gaps.</p>}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/20">
            <h2 className="text-xl font-semibold text-white">ATS Compatibility</h2>
            <p className="mt-3 text-slate-400">Run a quick ATS keyword scan and get missing keyword suggestions.</p>
            <select
              value={atsField}
              onChange={(e) => setAtsField(e.target.value)}
              className="mt-4 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
            >
              <option value="software">Software</option>
              <option value="design">Design</option>
              <option value="marketing">Marketing</option>
              <option value="data">Data</option>
            </select>
            <button onClick={handleRunAtsCheck} className="mt-4 w-full rounded-2xl bg-sky-500 px-4 py-3 text-sm font-semibold text-slate-950">Run ATS Check</button>
            {atsReport && (
              <div className="mt-4 space-y-3 rounded-2xl border border-slate-700 bg-slate-950 p-4 text-slate-200">
                <p className="text-sm uppercase tracking-[0.2em] text-slate-500">ATS Score</p>
                <p className="text-3xl font-semibold text-white">{atsReport.ats_score}</p>
                <div className="space-y-2">
                  {atsReport.missing_keywords?.length ? (
                    <div>
                      <p className="text-sm font-semibold text-white">Missing keywords</p>
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-400">
                        {atsReport.missing_keywords.map((keyword) => (
                          <li key={keyword}>{keyword}</li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <p className="text-sm text-slate-400">No missing keywords detected.</p>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/20">
            <h2 className="text-xl font-semibold text-white">Quick Actions</h2>
            <div className="mt-4 grid gap-3">
              <button onClick={handleAutoSave} className="rounded-2xl bg-sky-500 px-4 py-3 text-sm font-semibold text-slate-950">Save Draft</button>
              <button onClick={handleSaveVersion} className="rounded-2xl border border-slate-700 px-4 py-3 text-sm text-slate-200">Save Version</button>
              <button onClick={handleDuplicateResume} className="rounded-2xl border border-slate-700 px-4 py-3 text-sm text-slate-200">Duplicate Resume</button>
              <button onClick={handleExportPdf} className="rounded-2xl border border-slate-700 px-4 py-3 text-sm text-slate-200">Generate & Download PDF</button>
              <button onClick={handleGenerateQr} className="rounded-2xl border border-slate-700 px-4 py-3 text-sm text-slate-200">Download QR Code</button>
            </div>
            <div className="mt-5 space-y-3">
              <label className="block text-sm font-medium text-slate-300">Email resume</label>
              <input
                type="email"
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                placeholder="recipient@example.com"
                className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
              />
              <button onClick={handleEmailResume} className="w-full rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-slate-950">Send Resume</button>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/20">
            <h2 className="text-xl font-semibold text-white">Section Notes</h2>
            <div className="mt-4 space-y-3 text-slate-300">
              <p>Add at least 5 skills and two projects for maximum impact.</p>
              <p>Autosave runs every 30 seconds when your draft has content.</p>
              <p>Save versions to restore earlier resume drafts.</p>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/20">
            <h2 className="text-xl font-semibold text-white">Version History</h2>
            <div className="mt-4 space-y-3 text-slate-300">
              {versions.length ? versions.map((version) => (
                <div key={version.id} className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-white">{version.name}</p>
                      <p className="text-sm text-slate-500">{new Date(version.created_at).toLocaleString()}</p>
                    </div>
                    <button onClick={() => handleRestoreVersion(version.id)} className="rounded-2xl border border-slate-700 px-3 py-2 text-xs text-slate-200">Restore</button>
                  </div>
                </div>
              )) : <p className="text-slate-400">No saved versions yet.</p>}
            </div>
          </div>
        </aside>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/20">
          <h2 className="text-xl font-semibold text-white">Skill Set</h2>
          <div className="mt-4 flex gap-3">
            <input
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
              placeholder="Add a skill"
            />
            <button
              type="button"
              onClick={() => {
                if (!skillInput.trim()) return
                setSkills((prev) => [...prev, skillInput.trim()])
                setSkillInput('')
              }}
              className="rounded-2xl bg-sky-500 px-4 py-3 text-sm font-semibold text-slate-950"
            >
              Add
            </button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {skills.map((skill, index) => (
              <button key={skill + index} onClick={() => setSkills((prev) => prev.filter((_, idx) => idx !== index))} className="rounded-full border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200">
                {skill} ×
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/20">
          <h2 className="text-xl font-semibold text-white">Projects</h2>
          <div className="mt-4 space-y-4">
            {projects.map((project, index) => (
              <div key={index} className="space-y-3 rounded-2xl border border-slate-800 bg-slate-950 p-4">
                <input
                  value={project.title}
                  onChange={(e) => updateArrayItem(setProjects, index, 'title', e.target.value)}
                  className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
                  placeholder="Project title"
                />
                <input
                  value={project.technologies}
                  onChange={(e) => updateArrayItem(setProjects, index, 'technologies', e.target.value)}
                  className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
                  placeholder="Technologies"
                />
                <textarea
                  value={project.description}
                  onChange={(e) => updateArrayItem(setProjects, index, 'description', e.target.value)}
                  rows={3}
                  className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
                  placeholder="Project description"
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() => setProjects((prev) => [...prev, { ...emptyProject }])}
              className="rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-200"
            >
              Add Project
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/20">
        <h2 className="text-xl font-semibold text-white">Certifications</h2>
        <div className="mt-4 space-y-4">
          {certifications.map((cert, index) => (
            <div key={index} className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
              <p className="font-semibold text-white">{cert.certificate_name || 'Unnamed certification'}</p>
              <p className="text-sm text-slate-400">{cert.organization}</p>
            </div>
          ))}
          <div className="flex gap-3">
            <input
              value={certInput}
              onChange={(e) => setCertInput(e.target.value)}
              className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
              placeholder="Add certification name"
            />
            <button
              type="button"
              onClick={() => {
                if (!certInput.trim()) return
                setCertifications((prev) => [...prev, { certificate_name: certInput.trim(), organization: '' }])
                setCertInput('')
              }}
              className="rounded-2xl bg-sky-500 px-4 py-3 text-sm font-semibold text-slate-950"
            >
              Add
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

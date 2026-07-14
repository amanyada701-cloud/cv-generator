import { Link } from 'react-router-dom'
import { FaFileInvoice, FaPalette, FaHistory, FaUserShield, FaChevronDown, FaCheckCircle, FaStar, FaAward, FaCloudUploadAlt, FaExchangeAlt } from 'react-icons/fa'
import { useState } from 'react'

const templates = [
  { name: 'Modern Elegant', category: 'Modern', desc: 'Sleek spacing and elegant headers.' },
  { name: 'ATS Minimal', category: 'ATS Friendly', desc: 'Optimized for parsing with strict margins.' },
  { name: 'Creative Designer', category: 'Creative', desc: 'Expressive colors and left sidebar layout.' },
  { name: 'Corporate Executive', category: 'Corporate', desc: 'Standard business structure with heavy headers.' },
  { name: 'Academic Scholar', category: 'Academic', desc: 'Minimal layout optimized for publication lists.' },
]

const features = [
  { icon: <FaFileInvoice className="text-blue-600 text-xl" />, title: 'Real-time Live Preview', description: 'See your changes instantly side-by-side as you type in the editor.' },
  { icon: <FaPalette className="text-blue-600 text-xl" />, title: 'Premium Styling Palette', description: 'Quickly toggle templates, fonts, and professional color patterns.' },
  { icon: <FaCloudUploadAlt className="text-blue-600 text-xl" />, title: 'Persistent Auto-Save', description: 'Never lose your drafts. Changes are saved locally and synced to the cloud.' },
  { icon: <FaHistory className="text-blue-600 text-xl" />, title: 'Version History Timeline', description: 'Save snapshots and revert/restore to any previous state in one click.' },
  { icon: <FaExchangeAlt className="text-blue-600 text-xl" />, title: 'Multiple Export Formats', description: 'Download as high-fidelity PDF, clean text, docx-ready document, or structured JSON.' },
  { icon: <FaUserShield className="text-blue-600 text-xl" />, title: 'Secure User Space', description: 'Protected by JWT and refresh tokens. Full privacy control over your portfolio.' },
]

const testimonials = [
  { quote: 'Creating a modern resume took less than 10 minutes. The layout generated is beautiful and readable.', author: 'Maya Chen', role: 'Software Engineer' },
  { quote: 'The version snapshots saved my application. I could restore previous resume variations instantly.', author: 'Daniel Ortiz', role: 'Product Manager' },
  { quote: 'A robust and elegant builder. The public portfolio feature tracks views, which is super useful.', author: 'Riya Patel', role: 'UX Designer' },
]

const faqs = [
  { question: 'Is my data secure?', answer: 'Yes, your data is saved securely. Resumes are only public if you explicitly choose to create a public portfolio link.' },
  { question: 'Does it support ATS friendly formats?', answer: 'Absolutely. We provide dedicated ATS-friendly templates optimized for applicant tracking systems.' },
  { question: 'How does the version timeline work?', answer: 'Every time you want to capture a state of your resume, you can save a named version snapshot. You can restore that version at any time.' },
]

export default function LandingPage() {
  const [activeFaq, setActiveFaq] = useState(null)

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 antialiased">
      {/* Header */}
      <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur sticky top-0 z-50">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white font-bold text-lg">
              CV
            </div>
            <div>
              <p className="text-md font-bold text-slate-900 leading-none">SmartCV Studio</p>
              <p className="text-xs text-slate-500 mt-1">Professional Resume Ecosystem</p>
            </div>
          </div>
          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <a href="#templates" className="transition hover:text-blue-600">Templates</a>
            <a href="#features" className="transition hover:text-blue-600">Features</a>
            <a href="#faq" className="transition hover:text-blue-600">FAQ</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link to="/login" className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
              Sign In
            </Link>
            <Link to="/register" className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 shadow-md shadow-blue-100">
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative mx-auto max-w-7xl px-6 py-20 lg:py-28 grid items-center gap-12 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 border border-blue-100 px-3 py-1.5 text-xs font-semibold text-blue-700">
            <FaAward /> Professional AI Resume Builder
          </div>
          <h1 className="text-4xl font-extrabold leading-tight text-slate-900 sm:text-5xl lg:text-6xl tracking-tight">
            Create a Professional <span className="text-blue-600">Resume</span> in Minutes
          </h1>
          <p className="max-w-2xl text-lg text-slate-600">
            Build stunning, ATS-ready resumes and portfolio websites using real-time previews, version controls, and recruiter-approved layouts.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link to="/register" className="rounded-xl bg-blue-600 px-6 py-3.5 font-bold text-white transition hover:bg-blue-700 shadow-lg shadow-blue-100">
              Create Resume
            </Link>
            <a href="#templates" className="rounded-xl border border-slate-200 bg-white px-6 py-3.5 font-bold text-slate-700 transition hover:bg-slate-50">
              Browse Templates
            </a>
          </div>
          <div className="flex flex-wrap gap-6 text-sm font-medium text-slate-500 pt-4">
            <span className="flex items-center gap-2"><FaCheckCircle className="text-green-500" /> No hidden fees</span>
            <span className="flex items-center gap-2"><FaCheckCircle className="text-green-500" /> ATS success optimization</span>
            <span className="flex items-center gap-2"><FaCheckCircle className="text-green-500" /> Interactive live customizer</span>
          </div>
        </div>

        {/* Live Resume Mockup Preview */}
        <div className="lg:col-span-5 relative">
          <div className="absolute inset-0 bg-blue-400/10 blur-3xl rounded-3xl -z-10" />
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="border-b border-slate-100 pb-4 mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-red-400" />
                <span className="h-3 w-3 rounded-full bg-yellow-400" />
                <span className="h-3 w-3 rounded-full bg-green-400" />
              </div>
              <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">Live Preview</span>
            </div>
            
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Yadav Kumar</h3>
                  <p className="text-xs text-blue-600 font-semibold mt-0.5">Software Architect</p>
                </div>
                <p className="text-[10px] text-slate-400 text-right">ktm, Nepal<br />yadav@example.com</p>
              </div>
              <hr className="border-slate-100" />
              <div>
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Professional Summary</h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Experienced engineer specialized in Python Flask backends, React SPAs, and robust SaaS deployment strategies.
                </p>
              </div>
              <div>
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Education</h4>
                <div className="mt-1 flex justify-between items-center text-xs text-slate-700">
                  <p className="font-semibold">BBA at Pokhara University</p>
                  <span className="text-[10px] text-slate-400">2021 - 2025</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="border-y border-slate-200/80 bg-white py-12">
        <div className="mx-auto max-w-7xl px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <p className="text-3xl font-extrabold text-blue-600">100K+</p>
            <p className="text-sm font-semibold text-slate-500 mt-1">Resumes Created</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold text-blue-600">95%</p>
            <p className="text-sm font-semibold text-slate-500 mt-1">ATS Success Rate</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold text-blue-600">50+</p>
            <p className="text-sm font-semibold text-slate-500 mt-1">Premium Templates</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold text-blue-600">24/7</p>
            <p className="text-sm font-semibold text-slate-500 mt-1">Instant Support</p>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="mx-auto max-w-7xl px-6 py-20 lg:py-28 space-y-12">
        <div className="text-center space-y-4">
          <p className="text-sm uppercase tracking-[0.2em] font-extrabold text-blue-600">Core Features</p>
          <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">Everything you need to land interviews</h2>
          <p className="max-w-2xl mx-auto text-slate-600">
            A comprehensive suite of tools optimized for creating professional, beautiful resume layouts.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feat, idx) => (
            <div key={idx} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md hover:border-slate-300">
              <div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center mb-4">
                {feat.icon}
              </div>
              <h3 className="text-lg font-bold text-slate-900">{feat.title}</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{feat.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Templates Gallery Showcase */}
      <section id="templates" className="bg-white border-y border-slate-200/80 py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-6 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-4">
              <p className="text-sm uppercase tracking-[0.2em] font-extrabold text-blue-600">Template Showcase</p>
              <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">Recruiter-approved layout designs</h2>
            </div>
            <Link to="/register" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 transition">
              Explore All Templates
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {templates.map((temp, idx) => (
              <div key={idx} className="group rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 transition hover:border-blue-400 hover:bg-white hover:shadow-md">
                <div className="h-44 rounded-xl bg-gradient-to-br from-slate-200 to-slate-100 flex items-center justify-center font-bold text-slate-400 group-hover:from-blue-50 group-hover:to-blue-100 group-hover:text-blue-400 transition-all duration-300">
                  {temp.category}
                </div>
                <h3 className="mt-4 font-bold text-slate-950">{temp.name}</h3>
                <p className="mt-1 text-xs text-slate-500 leading-relaxed">{temp.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:py-28 space-y-12">
        <div className="text-center space-y-4">
          <p className="text-sm uppercase tracking-[0.2em] font-extrabold text-blue-600">User Reviews</p>
          <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">Loved by ambitious job seekers</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {testimonials.map((test, idx) => (
            <div key={idx} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex gap-1 text-amber-400">
                  <FaStar /><FaStar /><FaStar /><FaStar /><FaStar />
                </div>
                <p className="text-slate-600 italic">“{test.quote}”</p>
              </div>
              <div className="mt-6 border-t border-slate-100 pt-4 flex items-center justify-between text-xs">
                <p className="font-bold text-slate-900">{test.author}</p>
                <p className="text-slate-400">{test.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="bg-[#0F172A] text-slate-200 py-20 lg:py-28">
        <div className="mx-auto max-w-4xl px-6 space-y-12">
          <div className="text-center space-y-4">
            <p className="text-sm uppercase tracking-[0.2em] font-extrabold text-blue-400">FAQ</p>
            <h2 className="text-3xl font-extrabold text-white">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div key={idx} className="rounded-2xl border border-slate-800 bg-slate-900/50 overflow-hidden">
                <button
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  className="w-full flex items-center justify-between px-6 py-5 text-left font-bold text-white hover:bg-slate-800/30 transition"
                >
                  <span>{faq.question}</span>
                  <FaChevronDown className={`text-slate-400 transition-transform ${activeFaq === idx ? 'rotate-180' : ''}`} />
                </button>
                {activeFaq === idx && (
                  <div className="px-6 pb-6 text-sm text-slate-400 leading-relaxed border-t border-slate-800 pt-4 bg-slate-950/20">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-7xl px-6 flex flex-col gap-6 md:flex-row md:items-center md:justify-between text-sm text-slate-500">
          <p>© 2026 SmartCV Studio. Empowering professionals worldwide.</p>
          <div className="flex gap-6">
            <a href="#templates" className="transition hover:text-blue-600">Templates</a>
            <a href="#features" className="transition hover:text-blue-600">Features</a>
            <a href="#faq" className="transition hover:text-blue-600">FAQ</a>
          </div>
        </div>
      </footer>
    </div>
  )
}

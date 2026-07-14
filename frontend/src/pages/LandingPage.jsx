import { Link } from 'react-router-dom'

const templates = [
  'Modern',
  'Professional',
  'Executive',
  'Creative',
  'Academic',
  'Minimal',
  'Corporate',
  'Developer',
  'Designer',
  'Elegant',
]

const features = [
  { title: 'AI Resume Writing', description: 'Generate polished summaries and bullet points in seconds.' },
  { title: 'Professional Templates', description: 'Choose from modern, executive, creative, and developer-friendly layouts.' },
  { title: 'Cover Letter Generator', description: 'Create tailored cover letters that match your resume in one click.' },
  { title: 'Portfolio Builder', description: 'Publish a professional website from your resume data.' },
  { title: 'PDF & DOCX Download', description: 'Export your work in multiple formats with one tap.' },
  { title: 'Resume Sharing', description: 'Send your resume with a secure public link or direct download.' },
  { title: 'Modern Design', description: 'Premium visuals, elegant spacing, and polished typography.' },
  { title: 'Cloud Save', description: 'Keep your resumes safely stored and available across devices.' },
]

const testimonials = [
  { quote: 'The entire experience feels premium. I shipped my resume and portfolio in under an hour.', author: 'Maya Chen' },
  { quote: 'The AI writing tools gave me better phrasing than I could have written myself.', author: 'Daniel Ortiz' },
  { quote: 'This felt like a real SaaS product, not a simple template site.', author: 'Riya Patel' },
]

const faqs = [
  { question: 'Can I start without creating an account?', answer: 'You can preview the experience, but saving, exporting, and using the AI tools requires sign in.' },
  { question: 'Do you support multi-language resumes?', answer: 'Yes, you can create content in multiple languages and export it in several formats.' },
  { question: 'Can I customize the layout and theme?', answer: 'Absolutely. You can change fonts, spacing, color themes, and section order in the builder.' },
]

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.14),_transparent_40%)] px-4 py-8 text-slate-200 sm:px-6 lg:px-8">
      <section className="mx-auto flex max-w-7xl flex-col gap-10 rounded-[2rem] border border-slate-800/80 bg-slate-950/70 p-6 shadow-2xl shadow-slate-950/40 backdrop-blur-xl lg:p-10">
        <header className="flex items-center justify-between rounded-full border border-slate-800/70 bg-slate-900/70 px-4 py-3 backdrop-blur">
          <div>
            <p className="text-lg font-semibold text-white">SmartCV Studio</p>
            <p className="text-sm text-slate-400">AI-powered resume builder</p>
          </div>
          <nav className="hidden items-center gap-6 text-sm text-slate-300 md:flex">
            <a href="#templates" className="transition hover:text-white">Templates</a>
            <a href="#features" className="transition hover:text-white">Features</a>
            <a href="#faq" className="transition hover:text-white">FAQ</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link to="/login" className="rounded-full border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-sky-400 hover:text-white">Login</Link>
            <Link to="/register" className="rounded-full bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400">Register</Link>
          </div>
        </header>

        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-6">
            <div className="inline-flex items-center rounded-full border border-sky-500/20 bg-sky-500/10 px-3 py-2 text-sm text-sky-300">
              Premium AI Resume Builder for ambitious professionals
            </div>
            <h1 className="max-w-3xl text-4xl font-semibold leading-tight text-white sm:text-5xl lg:text-6xl">
              Create Professional Resumes in Minutes
            </h1>
            <p className="max-w-2xl text-lg text-slate-400 sm:text-xl">
              Build stunning resumes, cover letters, and portfolios with AI assistance and professional templates.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/register" className="rounded-full bg-sky-500 px-6 py-3 font-semibold text-slate-950 transition hover:bg-sky-400">Create Resume</Link>
              <Link to="/login" className="rounded-full border border-slate-700 px-6 py-3 font-semibold text-slate-200 transition hover:border-sky-400 hover:text-white">Get Started</Link>
            </div>
            <div className="flex flex-wrap gap-4 text-sm text-slate-400">
              <span>✓ AI writing assistance</span>
              <span>✓ Live preview</span>
              <span>✓ PDF & DOCX export</span>
            </div>
          </div>

          <div className="rounded-[2rem] border border-slate-800 bg-slate-900/80 p-5 shadow-xl shadow-slate-950/50">
            <div className="rounded-[1.5rem] border border-slate-800 bg-slate-950/80 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-400">Live resume preview</p>
                  <p className="mt-2 text-xl font-semibold text-white">Executive Resume</p>
                </div>
                <div className="rounded-full bg-emerald-500/15 px-3 py-1 text-sm text-emerald-300">Ready to share</div>
              </div>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {['AI Summary', 'Professional Layout', 'Portfolio Link', 'One-Click Export'].map((item) => (
                  <div key={item} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 text-sm text-slate-300">
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="templates" className="mx-auto max-w-7xl space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-sky-400">Template showcase</p>
            <h2 className="mt-2 text-3xl font-semibold text-white">Choose from premium resume layouts</h2>
          </div>
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-5">
          {templates.map((template) => (
            <div key={template} className="rounded-[1.25rem] border border-slate-800 bg-slate-900/80 p-5 shadow-lg shadow-slate-950/30">
              <div className="h-32 rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-800 to-slate-950" />
              <p className="mt-4 font-semibold text-white">{template}</p>
              <p className="mt-2 text-sm text-slate-400">Modern, polished, and recruiter-ready.</p>
            </div>
          ))}
        </div>
      </section>

      <section id="features" className="mx-auto max-w-7xl space-y-6">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-sky-400">Features</p>
          <h2 className="mt-2 text-3xl font-semibold text-white">Everything you need to create a standout resume</h2>
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {features.map((feature) => (
            <div key={feature.title} className="rounded-[1.25rem] border border-slate-800 bg-slate-900/80 p-6 shadow-lg shadow-slate-950/30">
              <h3 className="text-lg font-semibold text-white">{feature.title}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-400">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-[1.5rem] border border-slate-800 bg-slate-900/80 p-8">
          <p className="text-sm uppercase tracking-[0.3em] text-sky-400">Benefits</p>
          <h2 className="mt-2 text-3xl font-semibold text-white">Launch faster with a polished hiring story</h2>
          <div className="mt-6 space-y-4 text-slate-400">
            <p>• Create professional resumes in minutes with guided sections and smart AI suggestions.</p>
            <p>• Publish a portfolio website and share a public link instantly.</p>
            <p>• Export to PDF, DOCX, HTML, TXT, and JSON without losing formatting.</p>
            <p>• Keep everything secure with JWT authentication and cloud saving.</p>
          </div>
        </div>
        <div className="rounded-[1.5rem] border border-slate-800 bg-slate-950/80 p-8">
          <p className="text-sm uppercase tracking-[0.3em] text-sky-400">Testimonials</p>
          <div className="mt-6 space-y-4">
            {testimonials.map((item) => (
              <div key={item.author} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                <p className="text-slate-300">“{item.quote}”</p>
                <p className="mt-3 text-sm text-slate-500">— {item.author}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-7xl rounded-[1.5rem] border border-slate-800 bg-slate-900/80 p-8">
        <p className="text-sm uppercase tracking-[0.3em] text-sky-400">FAQ</p>
        <h2 className="mt-2 text-3xl font-semibold text-white">Questions that come up before getting started</h2>
        <div className="mt-6 space-y-4">
          {faqs.map((faq) => (
            <div key={faq.question} className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <p className="font-semibold text-white">{faq.question}</p>
              <p className="mt-2 text-sm leading-6 text-slate-400">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="mx-auto flex max-w-7xl flex-col gap-4 border-t border-slate-800/80 pt-6 text-sm text-slate-500 md:flex-row md:items-center md:justify-between">
        <p>© 2026 SmartCV Studio. Build your next career move with confidence.</p>
        <div className="flex gap-4">
          <a href="#templates" className="transition hover:text-white">Templates</a>
          <a href="#features" className="transition hover:text-white">Features</a>
          <a href="#faq" className="transition hover:text-white">FAQ</a>
        </div>
      </footer>
    </main>
  )
}

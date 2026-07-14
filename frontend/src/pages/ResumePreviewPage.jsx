export default function ResumePreviewPage() {
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_0.65fr]">
      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/20">
        <h1 className="text-2xl font-semibold text-white">Live Preview</h1>
        <p className="mt-2 text-slate-400">See a real-time preview of your resume as you customize your content and layout.</p>
        <div className="mt-6 space-y-4 rounded-3xl border border-slate-800 bg-slate-950/80 p-6 text-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Candidate</p>
              <p className="text-xl font-semibold text-white">Alex Morgan</p>
            </div>
            <div className="rounded-full bg-sky-500/10 px-3 py-1 text-sm text-sky-300">Senior Product Designer</div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
              <p className="text-sm text-slate-500">Summary</p>
              <p className="mt-2 text-sm text-slate-300">Crafting thoughtful interfaces and leading cross-functional product work with clarity and impact.</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
              <p className="text-sm text-slate-500">Highlights</p>
              <p className="mt-2 text-sm text-slate-300">UX strategy • Design systems • Cross-functional leadership</p>
            </div>
          </div>
        </div>
      </section>
      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/20">
        <div className="h-full rounded-3xl border border-slate-800 bg-slate-950 p-6 text-slate-200">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Preview panel</p>
          <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <p className="text-lg font-semibold text-white">Professional layout</p>
            <p className="mt-2 text-sm text-slate-400">The preview updates instantly as you change content, theme, and structure.</p>
          </div>
        </div>
      </section>
    </div>
  )
}

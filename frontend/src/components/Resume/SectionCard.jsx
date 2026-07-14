export default function SectionCard({ title, children }) {
  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-950/90 p-6 text-slate-200 shadow-xl shadow-slate-950/20">
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      <div className="mt-4 space-y-3">{children}</div>
    </div>
  )
}

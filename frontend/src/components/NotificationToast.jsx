export default function NotificationToast({ notifications }) {
  return (
    <div className="fixed right-4 top-4 z-50 flex flex-col gap-3">
      {notifications.map(({ id, message, type }) => (
        <div key={id} className={`max-w-sm rounded-3xl border px-4 py-3 shadow-xl ${type === 'error' ? 'border-red-500 bg-red-600 text-white' : 'border-emerald-500 bg-emerald-600 text-slate-950'}`}>
          <p className="text-sm font-semibold">{message}</p>
        </div>
      ))}
    </div>
  )
}

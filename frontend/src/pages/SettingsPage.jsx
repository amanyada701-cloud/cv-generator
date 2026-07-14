import { useTheme } from '../context/ThemeContext'
import { useNotifications } from '../context/NotificationContext'

export default function SettingsPage() {
  const { theme, font, setTheme, setFont, themes, fonts } = useTheme()
  const { showNotification } = useNotifications()

  const handleThemeChange = (value) => {
    setTheme(value)
    showNotification(`Theme set to ${value}`, 'success')
  }

  const handleFontChange = (value) => {
    setFont(value)
    showNotification(`Font set to ${value}`, 'success')
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/20">
        <h1 className="text-2xl font-semibold text-white">Settings</h1>
        <p className="mt-2 text-slate-400">Manage security, theme preferences, and notification settings.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-800 bg-slate-950/90 p-6 text-slate-200">
          <h2 className="text-xl font-semibold text-white">Theme</h2>
          <p className="mt-3 text-slate-400">Choose your workspace palette and resume font.</p>
          <div className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-200">Color palette</label>
              <select
                value={theme}
                onChange={(e) => handleThemeChange(e.target.value)}
                className="mt-3 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
              >
                {themes.map((themeOption) => (
                  <option key={themeOption} value={themeOption}>{themeOption}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-200">Font family</label>
              <select
                value={font}
                onChange={(e) => handleFontChange(e.target.value)}
                className="mt-3 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
              >
                {fonts.map((fontOption) => (
                  <option key={fontOption} value={fontOption}>{fontOption}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <div className="rounded-3xl border border-slate-800 bg-slate-950/90 p-6 text-slate-200">
          <h2 className="text-xl font-semibold text-white">Security</h2>
          <p className="mt-4 text-slate-400">Use a strong password and keep your account secure. Enable MFA when available.</p>
          <button
            type="button"
            onClick={() => showNotification('Security settings saved', 'success')}
            className="mt-6 rounded-2xl bg-sky-500 px-4 py-3 text-sm font-semibold text-slate-950"
          >
            Save preferences
          </button>
        </div>
      </div>
    </div>
  )
}

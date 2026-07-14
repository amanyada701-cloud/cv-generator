import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const ThemeContext = createContext(null)
const DEFAULT_THEME = 'dark'
const DEFAULT_FONT = 'Inter'
const THEMES = {
  dark: { '--surface': '#020617', '--surface-2': '#0f172a', '--text': '#e2e8f0', '--primary': '#38bdf8' },
  ocean: { '--surface': '#021727', '--surface-2': '#0f2135', '--text': '#dbeafe', '--primary': '#22d3ee' },
  sunset: { '--surface': '#2d0b1b', '--surface-2': '#3f1b33', '--text': '#ffe4e6', '--primary': '#fb7185' },
}
const FONTS = ['Inter', 'Georgia', 'Poppins', 'Roboto']

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(localStorage.getItem('cv_theme') || DEFAULT_THEME)
  const [font, setFont] = useState(localStorage.getItem('cv_font') || DEFAULT_FONT)

  useEffect(() => {
    localStorage.setItem('cv_theme', theme)
    Object.entries(THEMES[theme]).forEach(([key, value]) => {
      document.documentElement.style.setProperty(key, value)
    })
  }, [theme])

  useEffect(() => {
    localStorage.setItem('cv_font', font)
    document.documentElement.style.setProperty('--font-family', font)
  }, [font])

  const value = useMemo(() => ({ theme, font, setTheme, setFont, themes: Object.keys(THEMES), fonts: FONTS }), [theme, font])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  return useContext(ThemeContext)
}

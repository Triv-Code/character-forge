import { useState } from 'react'

import styles from './ThemePicker.module.css'

/** The user's choice, not the theme showing: 'system' follows the device. */
const THEMES = ['system', 'light', 'dark'] as const
type Theme = (typeof THEMES)[number]

/** The choice in effect. The script in index.html has already put any saved one on <html>. */
function currentTheme(): Theme {
  const shown = document.documentElement.dataset.theme
  return shown === 'light' || shown === 'dark' ? shown : 'system'
}

/** Shows the theme and remembers it. tokens.css does the rest, from <html data-theme>. */
function applyTheme(theme: Theme): void {
  if (theme === 'system') delete document.documentElement.dataset.theme
  else document.documentElement.dataset.theme = theme

  try {
    localStorage.setItem('theme', theme) // index.html reads this on the next visit
  } catch {
    // Storage is blocked: the theme still applies until the page is closed.
  }
}

const LABELS: Record<Theme, string> = {
  system: 'System',
  light: 'Light',
  dark: 'Dark',
}

export function ThemePicker() {
  const [selected, setSelected] = useState(currentTheme)

  function pick(theme: Theme) {
    setSelected(theme)
    applyTheme(theme)
  }

  return (
    <fieldset className={styles.picker}>
      <legend className={styles.legend}>Theme</legend>
      {THEMES.map((theme) => (
        <label key={theme} className={styles.option}>
          <input
            type="radio"
            name="theme"
            checked={theme === selected}
            onChange={() => {
              pick(theme)
            }}
          />
          <span>{LABELS[theme]}</span>
        </label>
      ))}
    </fieldset>
  )
}

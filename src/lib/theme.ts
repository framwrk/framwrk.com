import { useSyncExternalStore } from "react"

// The page follows the system color scheme. The header toggle overrides it
// for the current visit only. index.html applies the initial class before
// first paint so there is no flash of the wrong theme.

export type Theme = "light" | "dark"

const media = window.matchMedia("(prefers-color-scheme: dark)")
const listeners = new Set<() => void>()
let override: Theme | null = null

function getTheme(): Theme {
  return override ?? (media.matches ? "dark" : "light")
}

function apply() {
  const theme = getTheme()
  const root = document.documentElement
  root.classList.toggle("dark", theme === "dark")
  root.style.colorScheme = theme
  listeners.forEach((listener) => listener())
}

media.addEventListener("change", apply)

function subscribeTheme(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function toggleTheme() {
  override = getTheme() === "dark" ? "light" : "dark"
  apply()
}

function useTheme(): Theme {
  return useSyncExternalStore(subscribeTheme, getTheme)
}

export { getTheme, subscribeTheme, toggleTheme, useTheme }

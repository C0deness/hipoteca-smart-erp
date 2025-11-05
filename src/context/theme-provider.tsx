import { createContext, useContext, useEffect, useState, useMemo } from 'react'
import { getCookie, setCookie, removeCookie } from '@/lib/cookies'

type Theme = 'dark' | 'light' | 'system'
type ResolvedTheme = Exclude<Theme, 'system'>
type ColorScheme = 'neutral' | 'pastel' | 'ocean' | 'militar' | 'contraste' | 'neon' | 'arena' | 'cielo'

const DEFAULT_THEME = 'system'
const DEFAULT_COLOR_SCHEME = 'neutral'
const THEME_COOKIE_NAME = 'vite-ui-theme'
const COLOR_SCHEME_COOKIE_NAME = 'vite-ui-color-scheme'
const THEME_COOKIE_MAX_AGE = 60 * 60 * 24 * 365 // 1 year

type ThemeProviderProps = {
  children: React.ReactNode
  defaultTheme?: Theme
  defaultColorScheme?: ColorScheme
  storageKey?: string
}

type ThemeProviderState = {
  defaultTheme: Theme
  defaultColorScheme: ColorScheme
  resolvedTheme: ResolvedTheme
  theme: Theme
  colorScheme: ColorScheme
  setTheme: (theme: Theme) => void
  setColorScheme: (colorScheme: ColorScheme) => void
  resetTheme: () => void
}

const initialState: ThemeProviderState = {
  defaultTheme: DEFAULT_THEME,
  defaultColorScheme: DEFAULT_COLOR_SCHEME,
  resolvedTheme: 'light',
  theme: DEFAULT_THEME,
  colorScheme: DEFAULT_COLOR_SCHEME,
  setTheme: () => null,
  setColorScheme: () => null,
  resetTheme: () => null,
}

const ThemeContext = createContext<ThemeProviderState>(initialState)

export function ThemeProvider({
  children,
  defaultTheme = DEFAULT_THEME,
  defaultColorScheme = DEFAULT_COLOR_SCHEME,
  storageKey = THEME_COOKIE_NAME,
  ...props
}: ThemeProviderProps) {
  const [theme, _setTheme] = useState<Theme>(
    () => (getCookie(storageKey) as Theme) || defaultTheme
  )
  const [colorScheme, _setColorScheme] = useState<ColorScheme>(
    () => (getCookie(COLOR_SCHEME_COOKIE_NAME) as ColorScheme) || defaultColorScheme
  )

  // Optimized: Memoize the resolved theme calculation to prevent unnecessary re-computations
  const resolvedTheme = useMemo((): ResolvedTheme => {
    if (theme === 'system') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
    }
    return theme as ResolvedTheme
  }, [theme])

  useEffect(() => {
    const root = window.document.documentElement
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')

    const applyTheme = (currentResolvedTheme: ResolvedTheme) => {
      root.classList.remove('light', 'dark') // Remove existing theme classes
      root.classList.add(currentResolvedTheme) // Add the new theme class
    }

  const applyColorScheme = (currentColorScheme: ColorScheme) => {
    // Remove all possible color scheme classes
    root.classList.remove('neutral', 'pastel', 'ocean', 'militar', 'contraste', 'neon', 'arena', 'cielo')
    // Add the new color scheme class
    root.classList.add(currentColorScheme)
  }

    const handleChange = () => {
      if (theme === 'system') {
        const systemTheme = mediaQuery.matches ? 'dark' : 'light'
        applyTheme(systemTheme)
      }
    }

    // Apply theme and color scheme immediately
    applyTheme(resolvedTheme)
    applyColorScheme(colorScheme)

    mediaQuery.addEventListener('change', handleChange)

    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [theme, resolvedTheme, colorScheme])

  const setTheme = (theme: Theme) => {
    setCookie(storageKey, theme, THEME_COOKIE_MAX_AGE)
    _setTheme(theme)
  }

  const setColorScheme = (colorScheme: ColorScheme) => {
    setCookie(COLOR_SCHEME_COOKIE_NAME, colorScheme, THEME_COOKIE_MAX_AGE)
    _setColorScheme(colorScheme)
  }

  const resetTheme = () => {
    removeCookie(storageKey)
    removeCookie(COLOR_SCHEME_COOKIE_NAME)
    _setTheme(DEFAULT_THEME)
    _setColorScheme(DEFAULT_COLOR_SCHEME)
  }

  const contextValue = {
    defaultTheme,
    defaultColorScheme,
    resolvedTheme,
    resetTheme,
    theme,
    colorScheme,
    setTheme,
    setColorScheme,
  }

  return (
    <ThemeContext value={contextValue} {...props}>
      {children}
    </ThemeContext>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useTheme = () => {
  const context = useContext(ThemeContext)

  if (!context) throw new Error('useTheme must be used within a ThemeProvider')

  return context
}

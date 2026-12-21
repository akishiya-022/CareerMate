
import React, {
    createContext,
    useContext,
    useEffect,
    useState,
} from 'react'

export type ThemePreference = 'light' | 'dark' | 'system'

type ThemeContextType = {
    theme: ThemePreference
    setTheme: (theme: ThemePreference) => void
    resolvedTheme: 'light' | 'dark'
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [theme, setTheme] = useState<ThemePreference>(() => {
        const saved = localStorage.getItem('careermate-theme')
        return saved === 'light' || saved === 'dark' || saved === 'system'
            ? saved
            : 'system'
    })

    const [systemDark, setSystemDark] = useState(
        () => window.matchMedia('(prefers-color-scheme: dark)').matches
    )

    const resolvedTheme =
        theme === 'system' ? (systemDark ? 'dark' : 'light') : theme

    useEffect(() => {
        const media = window.matchMedia('(prefers-color-scheme: dark)')

        const updateSystemTheme = (event: MediaQueryListEvent) => {
            setSystemDark(event.matches)
        }

        setSystemDark(media.matches)
        media.addEventListener('change', updateSystemTheme)

        return () => media.removeEventListener('change', updateSystemTheme)
    }, [])

    useEffect(() => {
        localStorage.setItem('careermate-theme', theme)

        document.documentElement.classList.toggle(
            'dark',
            resolvedTheme === 'dark'
        )

        document.documentElement.dataset.theme = resolvedTheme
        document.documentElement.style.colorScheme = resolvedTheme
    }, [theme, resolvedTheme])

    return (
        <ThemeContext.Provider value={{ theme, setTheme, resolvedTheme }}>
            {children}
        </ThemeContext.Provider>
    )
}

export function useTheme() {
    const context = useContext(ThemeContext)

    if (!context) {
        throw new Error('useTheme must be used inside ThemeProvider')
    }

    return context
}

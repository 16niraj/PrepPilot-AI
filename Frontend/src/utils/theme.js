const THEME_STORAGE_KEY = 'preppilot-theme'

export function getInitialTheme() {
    try {
        const stored = localStorage.getItem(THEME_STORAGE_KEY)
        if (stored === 'dark' || stored === 'light') {
            return stored
        }
    } catch {
        // ignore storage errors
    }
    return 'light'
}

export function applyTheme(theme) {
    const nextTheme = theme === 'dark' ? 'dark' : 'light'
    document.documentElement.setAttribute('data-theme', nextTheme)
    try {
        localStorage.setItem(THEME_STORAGE_KEY, nextTheme)
    } catch {
        // ignore storage errors
    }
    return nextTheme
}

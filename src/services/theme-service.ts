export type ThemeMode = 'light' | 'dark';

export const THEME_COLORS: Readonly<Record<ThemeMode, string>> = {
  light: '#f1f3f5',
  dark: '#0f1216',
};

const THEME_STORAGE_KEY = 'kitten_math_theme';

export function getInitialTheme(): ThemeMode {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'dark' || stored === 'light') {
      return stored;
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return 'light';
}

export function applyTheme(theme: ThemeMode): void {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', theme);
    const themeColor = THEME_COLORS[theme];
    const metas = document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]');
    if (metas.length > 0) {
      metas[0].removeAttribute('media');
      metas[0].setAttribute('content', themeColor);
      for (let i = 1; i < metas.length; i++) {
        metas[i].remove();
      }
    } else if (document.head) {
      const meta = document.createElement('meta');
      meta.setAttribute('name', 'theme-color');
      meta.setAttribute('content', themeColor);
      document.head.appendChild(meta);
    }
  }
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage write errors
  }
}

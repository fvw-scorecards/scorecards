import { STORAGE_KEYS } from '../config/constants.js';
import { useState, useEffect, useCallback, useRef } from 'react';

const THEME_KEY = STORAGE_KEYS.THEME;
const THEMES = { LIGHT: 'light', DARK: 'dark' } as const;

type Theme = (typeof THEMES)[keyof typeof THEMES];

function getOSPreference(): Theme {
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return THEMES.DARK;
  }
  return THEMES.LIGHT;
}

function getSavedTheme(): Theme {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === THEMES.DARK || saved === THEMES.LIGHT) {
      return saved;
    }
  } catch {
    return getOSPreference();
  }
  return getOSPreference();
}

function applyThemeToDOM(theme: Theme) {
  document.documentElement.setAttribute('data-theme', theme);
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(getSavedTheme);
  const hasManualThemeSelection = useRef(false);

  useEffect(() => {
    applyThemeToDOM(theme);
  }, [theme]);

  useEffect(() => {
    // Listen for OS preference changes
    if (window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleChange = (e: MediaQueryListEvent) => {
        let saved: string | null = null;
        try {
          saved = localStorage.getItem(THEME_KEY);
        } catch {
          // Storage is optional; continue following the OS preference.
        }
        if (!hasManualThemeSelection.current && !saved) {
          const newTheme = e.matches ? THEMES.DARK : THEMES.LIGHT;
          setTheme(newTheme);
        }
      };
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    hasManualThemeSelection.current = true;
    setTheme((current) => {
      const newTheme = current === THEMES.DARK ? THEMES.LIGHT : THEMES.DARK;
      try {
        localStorage.setItem(THEME_KEY, newTheme);
      } catch {
        // Keep the in-session preference when persistence is unavailable.
      }
      return newTheme;
    });
  }, []);

  return { theme, toggleTheme };
}

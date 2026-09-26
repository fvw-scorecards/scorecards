import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_VISUAL_STYLE,
  STORAGE_KEYS,
  VISUAL_STYLES,
  type VisualStyle,
} from '../config/constants.js';

function isVisualStyle(value: string | null): value is VisualStyle {
  return VISUAL_STYLES.some((style) => style === value);
}

function readVisualStyle(): VisualStyle {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.VISUAL_STYLE);
    return isVisualStyle(saved) ? saved : DEFAULT_VISUAL_STYLE;
  } catch {
    return DEFAULT_VISUAL_STYLE;
  }
}

function applyVisualStyle(style: VisualStyle): void {
  document.documentElement.setAttribute('data-visual-style', style);
}

export function useVisualStyle() {
  const [visualStyle, setVisualStyleState] = useState<VisualStyle>(readVisualStyle);

  useEffect(() => {
    applyVisualStyle(visualStyle);
  }, [visualStyle]);

  const setVisualStyle = useCallback((style: VisualStyle): boolean => {
    setVisualStyleState(style);
    applyVisualStyle(style);
    try {
      localStorage.setItem(STORAGE_KEYS.VISUAL_STYLE, style);
      return true;
    } catch {
      return false;
    }
  }, []);

  const resetVisualStyle = useCallback((): boolean => {
    setVisualStyleState(DEFAULT_VISUAL_STYLE);
    applyVisualStyle(DEFAULT_VISUAL_STYLE);
    try {
      localStorage.removeItem(STORAGE_KEYS.VISUAL_STYLE);
      return true;
    } catch {
      return false;
    }
  }, []);

  return { visualStyle, setVisualStyle, resetVisualStyle };
}

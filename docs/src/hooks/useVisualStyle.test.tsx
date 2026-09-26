import { jest, describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { act, renderHook } from '@testing-library/react';
import { useVisualStyle } from './useVisualStyle';

const STORAGE_KEY = 'scorecards_visual_style';

describe('useVisualStyle', () => {
  let stored: Map<string, string>;

  beforeEach(() => {
    stored = new Map();
    jest.spyOn(localStorage, 'getItem').mockImplementation((key) => stored.get(key) ?? null);
    jest.spyOn(localStorage, 'setItem').mockImplementation((key, value) => {
      stored.set(key, value);
    });
    jest.spyOn(localStorage, 'removeItem').mockImplementation((key) => {
      stored.delete(key);
    });
    document.documentElement.removeAttribute('data-visual-style');
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('falls back to refined when the saved preference is unknown', () => {
    localStorage.setItem(STORAGE_KEY, 'unknown');

    const { result } = renderHook(() => useVisualStyle());

    expect(result.current.visualStyle).toBe('refined');
    expect(document.documentElement).toHaveAttribute('data-visual-style', 'refined');
  });

  it('applies and persists a selected style without changing the theme', () => {
    document.documentElement.setAttribute('data-theme', 'dark');
    const { result } = renderHook(() => useVisualStyle());

    act(() => {
      expect(result.current.setVisualStyle('console')).toBe(true);
    });

    expect(document.documentElement).toHaveAttribute('data-visual-style', 'console');
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    expect(localStorage.getItem(STORAGE_KEY)).toBe('console');
  });

  it('keeps the in-session style when persistence is blocked and resets safely', () => {
    const { result } = renderHook(() => useVisualStyle());
    jest.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });

    act(() => {
      expect(result.current.setVisualStyle('matrix')).toBe(false);
    });
    expect(document.documentElement).toHaveAttribute('data-visual-style', 'matrix');

    jest.spyOn(localStorage, 'setItem').mockImplementation((key, value) => {
      stored.set(key, value);
    });
    localStorage.setItem(STORAGE_KEY, 'matrix');
    act(() => {
      expect(result.current.resetVisualStyle()).toBe(true);
    });
    expect(document.documentElement).toHaveAttribute('data-visual-style', 'refined');
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('still resets the session when removing the saved preference is blocked', () => {
    localStorage.setItem(STORAGE_KEY, 'matrix');
    const { result } = renderHook(() => useVisualStyle());
    jest.spyOn(localStorage, 'removeItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });

    act(() => {
      expect(result.current.resetVisualStyle()).toBe(false);
    });

    expect(document.documentElement).toHaveAttribute('data-visual-style', 'refined');
    expect(stored.get(STORAGE_KEY)).toBe('matrix');
  });
});

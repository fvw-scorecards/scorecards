import { jest, describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { act, renderHook } from '@testing-library/react';
import { useTheme } from './useTheme';

const savedValues = new Map<string, string>();

describe('useTheme storage failures', () => {
  beforeEach(() => {
    savedValues.clear();
    jest.spyOn(localStorage, 'getItem').mockImplementation((key) => savedValues.get(key) ?? null);
    jest.spyOn(localStorage, 'setItem').mockImplementation((key, value) => {
      savedValues.set(key, value);
    });
    document.documentElement.removeAttribute('data-theme');
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('falls back to the OS preference when storage reads are blocked', () => {
    jest.spyOn(localStorage, 'getItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });

    const { result } = renderHook(() => useTheme());

    expect(result.current.theme).toBe('light');
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
  });

  it('still changes the in-session theme when storage writes are blocked', () => {
    const { result } = renderHook(() => useTheme());
    jest.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });

    act(() => {
      result.current.toggleTheme();
    });

    expect(result.current.theme).toBe('dark');
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  });

  it('keeps a manually selected theme when storage writes are blocked and the OS changes', () => {
    let changeListener: ((event: MediaQueryListEvent) => void) | undefined;
    jest.spyOn(window, 'matchMedia').mockImplementation(
      () =>
        ({
          matches: false,
          media: '(prefers-color-scheme: dark)',
          onchange: null,
          addEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) => {
            changeListener = listener;
          },
          removeEventListener: () => {},
          addListener: () => {},
          removeListener: () => {},
          dispatchEvent: () => false,
        }) as MediaQueryList
    );
    const { result } = renderHook(() => useTheme());
    jest.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });

    act(() => {
      result.current.toggleTheme();
      changeListener?.({ matches: false } as MediaQueryListEvent);
    });

    expect(result.current.theme).toBe('dark');
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  });
});

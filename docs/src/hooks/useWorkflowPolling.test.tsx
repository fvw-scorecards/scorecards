import { jest, describe, it, expect, afterEach } from '@jest/globals';
import { renderHook } from '@testing-library/react';
import { useWorkflowPolling } from './useWorkflowPolling';

describe('useWorkflowPolling storage failures', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('uses the requested interval when storage reads are blocked', () => {
    jest.spyOn(localStorage, 'getItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });

    const { result } = renderHook(() =>
      useWorkflowPolling({ initialInterval: 60000, storageKey: 'polling-interval' })
    );

    expect(result.current.pollInterval).toBe(60000);
  });
});

import { describe, it, expect } from 'vitest';
import { cn } from './utils';

describe('Frontend Utils Unit Tests', () => {
  describe('cn helper', () => {
    it('merges class names correctly', () => {
      const result = cn('px-2 py-1', 'bg-blue-500', 'text-white');
      expect(result).toBe('px-2 py-1 bg-blue-500 text-white');
    });

    it('handles conditional class names', () => {
      const isTrue = true;
      const isFalse = false;
      const result = cn('base', isTrue && 'active', isFalse && 'hidden');
      expect(result).toBe('base active');
    });

    it('resolves tailwind conflicts via tailwind-merge', () => {
      const result = cn('px-2 py-1', 'p-4');
      expect(result).toBe('p-4');
    });
  });
});

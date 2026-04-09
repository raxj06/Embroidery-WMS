import { describe, it, expect } from 'vitest';
import { formatCurrency, formatDate } from './utils';

describe('Utility Functions', () => {
  describe('formatCurrency', () => {
    it('formats a number to INR currency string', () => {
      // Note: The actual formatting might vary by environment (e.g., spaces, non-breaking spaces)
      // but should contain the symbol and the digits correctly formatted.
      const result = formatCurrency(1500).replace(/\u00A0/g, ' ');
      expect(result).toContain('₹');
      expect(result).toContain('1,500');
    });

    it('handles zero correctly', () => {
      const result = formatCurrency(0).replace(/\u00A0/g, ' ');
      expect(result).toContain('0');
    });

    it('handles decimal values', () => {
      const result = formatCurrency(1234.56).replace(/\u00A0/g, ' ');
      expect(result).toContain('1,234.56');
    });
  });

  describe('formatDate', () => {
    it('formats an ISO date string correctly', () => {
      const result = formatDate('2026-04-04');
      // format(parseISO('2026-04-04'), 'dd MMM yyyy') -> "04 Apr 2026"
      expect(result).toBe('04 Apr 2026');
    });

    it('handles various date strings', () => {
      expect(formatDate('2025-12-25')).toBe('25 Dec 2025');
    });
  });
});

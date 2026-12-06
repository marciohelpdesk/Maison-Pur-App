import { describe, expect, it } from 'vitest';
import { getNextInvoiceNumber, isValidInvoiceNumber, normalizeInvoiceNumber } from './invoiceNumber';

describe('invoice numbers', () => {
  it('suggests the next sequence after the highest number for the current year', () => {
    const now = new Date('2026-12-06T12:00:00Z');
    expect(getNextInvoiceNumber([
      { invoice_number: 'MP-2026-003' },
      { invoice_number: 'MP-2026-011' },
      { invoice_number: 'MP-2025-099' },
      { invoice_number: 'CUSTOM-100' },
    ], now)).toBe('MP-2026-012');
  });

  it('accepts a custom invoice number entered by the user', () => {
    expect(isValidInvoiceNumber('OCEAN-PEARL-2026-A')).toBe(true);
    expect(normalizeInvoiceNumber('  OCEAN-PEARL-2026-A  ')).toBe('OCEAN-PEARL-2026-A');
  });

  it('rejects an empty invoice number', () => {
    expect(isValidInvoiceNumber('   ')).toBe(false);
  });
});

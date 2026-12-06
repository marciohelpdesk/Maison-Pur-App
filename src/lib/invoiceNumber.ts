export const MAX_INVOICE_NUMBER_LENGTH = 50;

export function normalizeInvoiceNumber(value: string): string {
  return value.trim().slice(0, MAX_INVOICE_NUMBER_LENGTH);
}

export function isValidInvoiceNumber(value: string): boolean {
  const normalized = value.trim();
  return normalized.length > 0 && normalized.length <= MAX_INVOICE_NUMBER_LENGTH;
}

export function getNextInvoiceNumber(
  invoices: Array<{ invoice_number?: string | null }>,
  now = new Date(),
): string {
  const year = now.getFullYear();
  const prefix = `MP-${year}-`;
  const highest = invoices.reduce((max, invoice) => {
    const number = invoice.invoice_number || '';
    if (!number.startsWith(prefix)) return max;
    const sequence = Number.parseInt(number.slice(prefix.length), 10);
    return Number.isFinite(sequence) ? Math.max(max, sequence) : max;
  }, 0);
  return `${prefix}${String(highest + 1).padStart(3, '0')}`;
}

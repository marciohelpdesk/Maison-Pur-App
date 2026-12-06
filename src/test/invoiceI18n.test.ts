import { describe, it, expect } from 'vitest';
import { format } from 'date-fns';
import { parseInvoiceLang, invoiceStrings, invoiceDateLocale, invoiceDateFormats } from '@/lib/invoiceI18n';

describe('invoiceI18n', () => {
  it('usa inglês por padrão e espanhol com ?lang=es', () => {
    expect(parseInvoiceLang(null)).toBe('en');
    expect(parseInvoiceLang('xx')).toBe('en');
    expect(parseInvoiceLang('es')).toBe('es');
    expect(parseInvoiceLang('ES-us')).toBe('es');
  });

  it('tem todas as frases traduzidas nos dois idiomas', () => {
    const keys = Object.keys(invoiceStrings.en);
    expect(Object.keys(invoiceStrings.es).sort()).toEqual(keys.sort());
    for (const k of keys) expect((invoiceStrings.es as any)[k]).toBeTruthy();
  });

  it('formata datas em espanhol', () => {
    const d = new Date('2026-12-06T12:00:00');
    expect(format(d, invoiceDateFormats.es.long, { locale: invoiceDateLocale.es })).toBe('6 de diciembre de 2026');
  });
});

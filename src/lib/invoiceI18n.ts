import { enUS, es } from 'date-fns/locale';
import type { Locale } from 'date-fns';

export type InvoiceLang = 'en' | 'es';

export const INVOICE_LANGS: { code: InvoiceLang; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
];

/** Lê o idioma da invoice a partir de ?lang= (padrão: inglês). */
export function parseInvoiceLang(value: string | null | undefined): InvoiceLang {
  return value?.toLowerCase().startsWith('es') ? 'es' : 'en';
}

export const invoiceDateLocale: Record<InvoiceLang, Locale> = { en: enUS, es };

/** Formato de data longo e curto por idioma. */
export const invoiceDateFormats: Record<InvoiceLang, { long: string; short: string; medium: string }> = {
  en: { long: 'MMMM dd, yyyy', short: 'MMM dd', medium: 'MMM dd, yyyy' },
  es: { long: "d 'de' MMMM 'de' yyyy", short: 'dd MMM', medium: 'dd MMM yyyy' },
};

const en = {
  notFoundTitle: 'Invoice Not Found',
  notFoundText: 'The link may be invalid or expired.',
  tagline: 'Cleaning with Integrity and Respect',
  invoice: 'INVOICE',
  issued: 'Issued:',
  due: 'Due:',
  service: 'Service:',
  paid: 'Paid',
  pending: 'Pending',
  billedTo: 'Billed To',
  description: 'Description',
  date: 'Date',
  qty: 'Qty',
  rate: 'Rate',
  amount: 'Amount',
  subtotal: 'Subtotal',
  ecoFee: 'Eco Fee',
  discount: 'Discount',
  totalUsd: 'Total (USD)',
  invoicePaid: '✓ This invoice has been paid',
  payViaZelle: 'Pay via Zelle',
  send: 'Send',
  to: 'to:',
  copied: 'Copied!',
  tapToCopy: 'Tap to copy',
  memoBefore: 'Please include invoice',
  memoAfter: 'in the memo.',
  memoFallback: 'number',
  otherMethods: 'Other Payment Methods',
  creditCard: 'Credit Card — available at maisonpurusa.com',
  checkPayable: 'Check payable to:',
  thankYou: 'Thank you for choosing Maison Pur.',
  guarantee: "Satisfaction Guaranteed: If you're not satisfied, we'll make it right.",
};

export type InvoiceStrings = typeof en;

const esStrings: InvoiceStrings = {
  notFoundTitle: 'Factura no encontrada',
  notFoundText: 'El enlace puede ser inválido o haber expirado.',
  tagline: 'Limpieza con Integridad y Respeto',
  invoice: 'FACTURA',
  issued: 'Emitida:',
  due: 'Vence:',
  service: 'Servicio:',
  paid: 'Pagada',
  pending: 'Pendiente',
  billedTo: 'Facturar a',
  description: 'Descripción',
  date: 'Fecha',
  qty: 'Cant.',
  rate: 'Precio',
  amount: 'Importe',
  subtotal: 'Subtotal',
  ecoFee: 'Tarifa ecológica',
  discount: 'Descuento',
  totalUsd: 'Total (USD)',
  invoicePaid: '✓ Esta factura ya fue pagada',
  payViaZelle: 'Pagar con Zelle',
  send: 'Envíe',
  to: 'a:',
  copied: '¡Copiado!',
  tapToCopy: 'Toque para copiar',
  memoBefore: 'Incluya la factura',
  memoAfter: 'en el concepto del pago.',
  memoFallback: 'número',
  otherMethods: 'Otros métodos de pago',
  creditCard: 'Tarjeta de crédito — disponible en maisonpurusa.com',
  checkPayable: 'Cheque a nombre de:',
  thankYou: 'Gracias por elegir Maison Pur.',
  guarantee: 'Satisfacción garantizada: si no está satisfecho, lo solucionamos.',
};

export const invoiceStrings: Record<InvoiceLang, InvoiceStrings> = { en, es: esStrings };

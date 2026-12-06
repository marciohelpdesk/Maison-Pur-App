import { format, isValid, parseISO } from 'date-fns';
import { enUS, es, ptBR, type Locale } from 'date-fns/locale';

export type InvoiceLanguage = 'en' | 'pt' | 'es';

export const INVOICE_LANGUAGES: Array<{ code: InvoiceLanguage; label: string; shortLabel: string }> = [
  { code: 'en', label: 'English', shortLabel: 'EN' },
  { code: 'pt', label: 'Português', shortLabel: 'PT' },
  { code: 'es', label: 'Español', shortLabel: 'ES' },
];

export interface InvoiceCopy {
  invoice: string;
  notFound: string;
  invalidLink: string;
  issued: string;
  due: string;
  service: string;
  paid: string;
  pending: string;
  billedTo: string;
  description: string;
  date: string;
  quantity: string;
  quantityShort: string;
  rate: string;
  amount: string;
  subtotal: string;
  ecoFee: string;
  discount: string;
  total: string;
  paidMessage: string;
  payViaZelle: string;
  send: string;
  tapToCopy: string;
  copied: string;
  includeInvoice: string;
  inMemo: string;
  otherPaymentMethods: string;
  creditCard: string;
  checkPayable: string;
  thankYou: string;
  satisfaction: string;
  downloadPdf: string;
  preparingPdf: string;
  language: string;
}

const translations: Record<InvoiceLanguage, InvoiceCopy> = {
  en: {
    invoice: 'INVOICE',
    notFound: 'Invoice Not Found',
    invalidLink: 'The link may be invalid or expired.',
    issued: 'Issued:',
    due: 'Due:',
    service: 'Service:',
    paid: 'Paid',
    pending: 'Pending',
    billedTo: 'Billed To',
    description: 'Description',
    date: 'Date',
    quantity: 'Quantity',
    quantityShort: 'Qty',
    rate: 'Rate',
    amount: 'Amount',
    subtotal: 'Subtotal',
    ecoFee: 'Eco Fee',
    discount: 'Discount',
    total: 'Total (USD)',
    paidMessage: '✓ This invoice has been paid',
    payViaZelle: 'Pay via Zelle',
    send: 'Send',
    tapToCopy: 'Tap to copy',
    copied: 'Copied!',
    includeInvoice: 'Please include invoice',
    inMemo: 'in the memo.',
    otherPaymentMethods: 'Other Payment Methods',
    creditCard: 'Credit Card — available at maisonpurusa.com',
    checkPayable: 'Check payable to:',
    thankYou: 'Thank you for choosing Maison Pur.',
    satisfaction: "Satisfaction Guaranteed: If you're not satisfied, we'll make it right.",
    downloadPdf: 'Download PDF',
    preparingPdf: 'Preparing PDF…',
    language: 'Invoice language',
  },
  pt: {
    invoice: 'FATURA',
    notFound: 'Fatura não encontrada',
    invalidLink: 'O link pode ser inválido ou ter expirado.',
    issued: 'Emitida em:',
    due: 'Vencimento:',
    service: 'Serviço:',
    paid: 'Paga',
    pending: 'Pendente',
    billedTo: 'Cobrado de',
    description: 'Descrição',
    date: 'Data',
    quantity: 'Quantidade',
    quantityShort: 'Qtd.',
    rate: 'Valor unit.',
    amount: 'Valor',
    subtotal: 'Subtotal',
    ecoFee: 'Taxa ecológica',
    discount: 'Desconto',
    total: 'Total (USD)',
    paidMessage: '✓ Esta fatura foi paga',
    payViaZelle: 'Pague via Zelle',
    send: 'Envie',
    tapToCopy: 'Toque para copiar',
    copied: 'Copiado!',
    includeInvoice: 'Inclua a fatura',
    inMemo: 'na descrição do pagamento.',
    otherPaymentMethods: 'Outras formas de pagamento',
    creditCard: 'Cartão de crédito — disponível em maisonpurusa.com',
    checkPayable: 'Cheque nominal a:',
    thankYou: 'Obrigado por escolher a Maison Pur.',
    satisfaction: 'Satisfação garantida: se não estiver satisfeito, faremos o necessário para resolver.',
    downloadPdf: 'Baixar PDF',
    preparingPdf: 'Preparando PDF…',
    language: 'Idioma da fatura',
  },
  es: {
    invoice: 'FACTURA',
    notFound: 'Factura no encontrada',
    invalidLink: 'El enlace puede ser inválido o haber caducado.',
    issued: 'Emitida:',
    due: 'Vencimiento:',
    service: 'Servicio:',
    paid: 'Pagada',
    pending: 'Pendiente',
    billedTo: 'Facturado a',
    description: 'Descripción',
    date: 'Fecha',
    quantity: 'Cantidad',
    quantityShort: 'Cant.',
    rate: 'Precio unit.',
    amount: 'Importe',
    subtotal: 'Subtotal',
    ecoFee: 'Tarifa ecológica',
    discount: 'Descuento',
    total: 'Total (USD)',
    paidMessage: '✓ Esta factura ha sido pagada',
    payViaZelle: 'Pague con Zelle',
    send: 'Envíe',
    tapToCopy: 'Toque para copiar',
    copied: '¡Copiado!',
    includeInvoice: 'Incluya la factura',
    inMemo: 'en la descripción del pago.',
    otherPaymentMethods: 'Otros métodos de pago',
    creditCard: 'Tarjeta de crédito — disponible en maisonpurusa.com',
    checkPayable: 'Cheque a nombre de:',
    thankYou: 'Gracias por elegir Maison Pur.',
    satisfaction: 'Satisfacción garantizada: si no está satisfecho, haremos lo necesario para resolverlo.',
    downloadPdf: 'Descargar PDF',
    preparingPdf: 'Preparando PDF…',
    language: 'Idioma de la factura',
  },
};

const locales: Record<InvoiceLanguage, Locale> = { en: enUS, pt: ptBR, es };

export function isInvoiceLanguage(value: string | null): value is InvoiceLanguage {
  return value === 'en' || value === 'pt' || value === 'es';
}

export function getInvoiceCopy(language: InvoiceLanguage): InvoiceCopy {
  return translations[language];
}

export function formatInvoiceDate(value: string, language: InvoiceLanguage, dateFormat = 'PPP'): string {
  if (!value) return '—';
  const date = parseISO(value);
  return isValid(date) ? format(date, dateFormat, { locale: locales[language] }) : value;
}

export function formatInvoiceServiceDate(value: string, language: InvoiceLanguage): string {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? formatInvoiceDate(value, language) : value;
}

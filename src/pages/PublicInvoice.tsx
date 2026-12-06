import { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { CheckCircle, Clock, Loader2, Leaf, Mail, Phone, MapPin, Globe, CreditCard, Droplets, Download } from 'lucide-react';
import { toast } from 'sonner';
import { usePublicInvoice } from '@/hooks/useInvoices';
import { BrandLogo } from '@/components/BrandLogo';
import { Button } from '@/components/ui/button';
import { generateInvoicePdf } from '@/lib/invoicePdf';
import {
  formatInvoiceDate,
  formatInvoiceServiceDate,
  getInvoiceCopy,
  INVOICE_LANGUAGES,
  isInvoiceLanguage,
  type InvoiceLanguage,
} from '@/lib/invoiceI18n';

export default function PublicInvoice() {
  const { token } = useParams<{ token: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedLanguage = searchParams.get('lang');
  const [language, setLanguage] = useState<InvoiceLanguage>(isInvoiceLanguage(requestedLanguage) ? requestedLanguage : 'en');
  const [isPreparingPdf, setIsPreparingPdf] = useState(false);
  const [copied, setCopied] = useState(false);
  const { data: invoice, isLoading, isError } = usePublicInvoice(token);
  const copy = getInvoiceCopy(language);

  const changeLanguage = (nextLanguage: InvoiceLanguage) => {
    setLanguage(nextLanguage);
    setCopied(false);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('lang', nextLanguage);
    setSearchParams(nextParams, { replace: true });
  };

  const handleDownload = async () => {
    if (!invoice || isPreparingPdf) return;
    setIsPreparingPdf(true);
    try {
      await generateInvoicePdf(invoice, language);
      toast.success('PDF downloaded!');
    } catch {
      toast.error('Could not generate the PDF. Please try again.');
    } finally {
      setIsPreparingPdf(false);
    }
  };

  const copyZelleNumber = async () => {
    try {
      await navigator.clipboard.writeText('9413304713');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy the number.');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'linear-gradient(180deg, #f8f6f1 0%, #f0ede6 100%)' }}>
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#2D5016' }} />
      </div>
    );
  }

  if (isError || !invoice) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4" style={{ background: 'linear-gradient(180deg, #f8f6f1 0%, #f0ede6 100%)' }}>
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2" style={{ color: '#2D5016', fontFamily: "'Playfair Display', Georgia, serif" }}>{copy.notFound}</h1>
          <p className="text-muted-foreground">{copy.invalidLink}</p>
        </div>
      </div>
    );
  }

  const isPaid = invoice.status === 'paid';
  const hasLineItems = invoice.line_items && invoice.line_items.length > 0;
  const subtotal = hasLineItems ? invoice.line_items.reduce((sum, item) => sum + Number(item.total || item.rate * item.quantity), 0) : Number(invoice.amount);
  const taxAmount = Number(invoice.tax) || 0;
  const discountAmount = Number(invoice.discount) || 0;
  const total = Number(invoice.amount);
  const sortedLineItems = [...invoice.line_items].sort((a, b) => (a.service_date || '').localeCompare(b.service_date || ''));

  return (
    <>
      <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      <div className="min-h-screen py-4 sm:py-8 px-2 sm:px-4" style={{ background: 'linear-gradient(180deg, #f8f6f1 0%, #f0ede6 100%)', fontFamily: "'Inter', sans-serif" }}>
        <div className="w-full max-w-2xl mx-auto mb-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-2xl border border-border/60 bg-card/90 p-3 shadow-sm">
          <div className="flex items-center gap-2" role="group" aria-label={copy.language}>
            <Globe size={16} className="ml-1 shrink-0 text-muted-foreground" />
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-muted p-1 flex-1">
              {INVOICE_LANGUAGES.map((option) => (
                <button
                  key={option.code}
                  type="button"
                  onClick={() => changeLanguage(option.code)}
                  aria-pressed={language === option.code}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${language === option.code ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
          <Button type="button" onClick={handleDownload} disabled={isPreparingPdf} className="h-10 rounded-xl gap-2 px-4 shrink-0">
            {isPreparingPdf ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
            {isPreparingPdf ? copy.preparingPdf : copy.downloadPdf}
          </Button>
        </div>

        <div className="w-full max-w-2xl mx-auto rounded-2xl overflow-hidden" style={{ background: '#ffffff', boxShadow: '0 25px 60px -15px rgba(45, 80, 22, 0.12), 0 4px 20px -5px rgba(0,0,0,0.06)' }}>
          <div style={{ height: 4, background: 'linear-gradient(90deg, #2D5016, #4A7C2E, #6B9B4E)' }} />

          <div className="flex justify-center px-4 sm:px-8 pt-6 sm:pt-8 pb-3 sm:pb-4">
            <BrandLogo className="h-14 sm:h-16 object-contain" />
          </div>

          <div className="px-4 sm:px-8 pb-4 sm:pb-6">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 sm:gap-0">
              <div>
                <p className="text-xs italic mb-2 sm:mb-3" style={{ color: '#4A7C2E' }}>Cleaning with Integrity and Respect</p>
                <div className="space-y-1 text-xs" style={{ color: '#6b7280' }}>
                  <p>3451 Queens St, Suite 925</p>
                  <p>Sarasota, FL 34231</p>
                  <div className="flex items-center gap-1.5 mt-2">
                    <Phone size={10} />
                    <span>+1 (941) 330-4713</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Globe size={10} />
                    <a href="https://maisonpurusa.com" target="_blank" rel="noopener noreferrer" className="underline hover:no-underline">maisonpurusa.com</a>
                  </div>
                </div>
              </div>

              <div className="sm:text-right">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-1" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2D5016' }}>
                  {copy.invoice}
                </h1>
                {invoice.invoice_number && (
                  <p className="text-sm font-mono font-semibold mb-2 sm:mb-3" style={{ color: '#2D5016' }}>#{invoice.invoice_number}</p>
                )}
                <div className="space-y-1 text-xs" style={{ color: '#6b7280' }}>
                  <div className="flex items-center sm:justify-end gap-2">
                    <span className="font-medium">{copy.issued}</span>
                    <span>{formatInvoiceDate(invoice.created_at, language)}</span>
                  </div>
                  {invoice.due_date && (
                    <div className="flex items-center sm:justify-end gap-2">
                      <span className="font-medium">{copy.due}</span>
                      <span>{formatInvoiceDate(invoice.due_date, language)}</span>
                    </div>
                  )}
                  {invoice.service_date && (
                    <div className="flex items-center sm:justify-end gap-2">
                      <span className="font-medium">{copy.service}</span>
                      <span>{formatInvoiceServiceDate(invoice.service_date, language)}</span>
                    </div>
                  )}
                </div>

                <div className="mt-3">
                  <span
                    className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full"
                    style={{ background: isPaid ? 'rgba(45, 80, 22, 0.1)' : 'rgba(217, 119, 6, 0.1)', color: isPaid ? '#2D5016' : '#b45309' }}
                  >
                    {isPaid ? <CheckCircle size={12} /> : <Clock size={12} />}
                    {isPaid ? copy.paid : copy.pending}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mx-4 sm:mx-8" style={{ height: 1, background: 'linear-gradient(90deg, transparent, #d1d5db, transparent)' }} />

          <div className="mx-4 sm:mx-8 my-4 sm:my-5 pl-4 py-3 rounded-r-xl" style={{ borderLeft: '3px solid #2D5016', background: 'rgba(45, 80, 22, 0.02)' }}>
            <p className="text-[10px] font-bold uppercase tracking-widest mb-2" style={{ color: '#2D5016' }}>{copy.billedTo}</p>
            <p className="text-base sm:text-lg font-semibold" style={{ color: '#1f2937' }}>{invoice.client_name}</p>
            {invoice.client_address && (
              <div className="flex items-start gap-1.5 mt-1 text-sm" style={{ color: '#6b7280' }}>
                <MapPin size={12} className="mt-0.5 shrink-0" />
                <span>{invoice.client_address}</span>
              </div>
            )}
            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-1 sm:gap-4 mt-1.5">
              {invoice.client_email && (
                <div className="flex items-center gap-1.5 text-sm" style={{ color: '#6b7280' }}>
                  <Mail size={12} />
                  <span className="break-all">{invoice.client_email}</span>
                </div>
              )}
              {invoice.client_phone && (
                <div className="flex items-center gap-1.5 text-sm" style={{ color: '#6b7280' }}>
                  <Phone size={12} />
                  <span>{invoice.client_phone}</span>
                </div>
              )}
            </div>
          </div>

          <div className="px-4 sm:px-8 pb-4 sm:pb-6">
            {hasLineItems ? (
              <>
                <div className="hidden sm:block rounded-xl overflow-hidden border" style={{ borderColor: '#e5e7eb' }}>
                  <table className="w-full">
                    <thead>
                      <tr style={{ background: '#2D5016' }}>
                        <th className="text-left px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-white">{copy.description}</th>
                        <th className="text-center px-3 py-3 text-[11px] font-bold uppercase tracking-wider text-white w-24">{copy.date}</th>
                        <th className="text-center px-3 py-3 text-[11px] font-bold uppercase tracking-wider text-white w-12">{copy.quantityShort}</th>
                        <th className="text-right px-3 py-3 text-[11px] font-bold uppercase tracking-wider text-white w-20">{copy.rate}</th>
                        <th className="text-right px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-white w-20">{copy.amount}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedLineItems.map((item, index) => (
                        <tr key={index} style={{ borderBottom: '1px solid #f3f4f6', background: index % 2 === 0 ? '#fafaf7' : '#ffffff' }}>
                          <td className="px-4 py-3">
                            <p className="text-sm font-medium" style={{ color: '#1f2937' }}>{item.property_name || item.description || item.service_type}</p>
                            {item.property_name && <p className="text-[11px]" style={{ color: '#9ca3af' }}>{item.description}{item.address ? ` · ${item.address}` : ''}</p>}
                          </td>
                          <td className="text-center px-3 py-3 text-[11px] font-medium" style={{ color: '#4b5563' }}>
                            {item.service_date ? formatInvoiceDate(item.service_date, language, 'P') : '—'}
                          </td>
                          <td className="text-center px-3 py-3 text-sm" style={{ color: '#4b5563' }}>{item.quantity || 1}</td>
                          <td className="text-right px-3 py-3 text-sm" style={{ color: '#4b5563' }}>${Number(item.rate || item.total).toFixed(2)}</td>
                          <td className="text-right px-4 py-3 text-sm font-semibold" style={{ color: '#1f2937' }}>${Number(item.total || (item.rate * item.quantity)).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="block sm:hidden space-y-2">
                  {sortedLineItems.map((item, index) => (
                    <div key={index} className="rounded-xl p-3.5" style={{ background: index % 2 === 0 ? '#fafaf7' : '#ffffff', border: '1px solid #e5e7eb' }}>
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold leading-tight" style={{ color: '#1f2937' }}>{item.property_name || item.description || item.service_type}</p>
                          {item.property_name && <p className="text-[11px] mt-0.5 leading-tight" style={{ color: '#9ca3af' }}>{item.description}{item.address ? ` · ${item.address}` : ''}</p>}
                        </div>
                        <p className="text-base font-bold shrink-0" style={{ color: '#2D5016' }}>${Number(item.total || (item.rate * item.quantity)).toFixed(2)}</p>
                      </div>
                      <div className="flex items-center gap-3 text-[11px]" style={{ color: '#6b7280' }}>
                        {item.service_date && <span>{formatInvoiceDate(item.service_date, language, 'P')}</span>}
                        <span>{copy.quantityShort}: {item.quantity || 1}</span>
                        <span>${Number(item.rate || item.total).toFixed(2)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : invoice.description ? (
              <div className="p-4 rounded-xl" style={{ background: '#fafaf7', border: '1px solid #e5e7eb' }}>
                <p className="text-[10px] uppercase tracking-wider font-semibold mb-1" style={{ color: '#2D5016' }}>{copy.description}</p>
                <p className="text-sm" style={{ color: '#4b5563' }}>{invoice.description}</p>
              </div>
            ) : null}

            <div className="my-4" style={{ height: 1, background: 'linear-gradient(90deg, transparent, rgba(45, 80, 22, 0.15), transparent)' }} />

            <div className="flex justify-end">
              <div className="w-full sm:w-64 space-y-2">
                <div className="flex justify-between text-sm" style={{ color: '#6b7280' }}>
                  <span>{copy.subtotal}</span>
                  <span className="font-medium">${subtotal.toFixed(2)}</span>
                </div>
                {taxAmount > 0 && (
                  <div className="flex justify-between text-sm" style={{ color: '#6b7280' }}>
                    <span className="flex items-center gap-1"><Leaf size={12} style={{ color: '#4A7C2E' }} /> {copy.ecoFee}</span>
                    <span className="font-medium">+${taxAmount.toFixed(2)}</span>
                  </div>
                )}
                {discountAmount > 0 && (
                  <div className="flex justify-between text-sm" style={{ color: '#4A7C2E' }}>
                    <span>{copy.discount}</span>
                    <span className="font-medium">-${discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between items-end pt-2" style={{ borderTop: '2px solid #2D5016' }}>
                  <span className="text-sm font-bold uppercase tracking-wider" style={{ color: '#2D5016' }}>{copy.total}</span>
                  <span className="text-xl sm:text-2xl font-bold" style={{ color: '#2D5016', fontFamily: "'Playfair Display', Georgia, serif" }}>${total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          {invoice.notes && (
            <div className="mx-4 sm:mx-8 mb-4 sm:mb-6 p-3 sm:p-4 rounded-xl" style={{ background: 'rgba(45, 80, 22, 0.04)', border: '1px solid rgba(45, 80, 22, 0.1)' }}>
              <p className="text-sm italic text-center leading-relaxed" style={{ color: '#4A7C2E' }}>"{invoice.notes}"</p>
            </div>
          )}

          <div className="px-4 sm:px-8 pb-4 sm:pb-6">
            {isPaid ? (
              <div className="w-full py-3.5 rounded-xl text-center font-bold text-sm" style={{ background: 'rgba(45, 80, 22, 0.08)', color: '#2D5016' }}>
                {copy.paidMessage}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-xl p-4 sm:p-5 text-center" style={{ background: 'linear-gradient(135deg, rgba(45, 80, 22, 0.06), rgba(74, 124, 46, 0.1))', border: '1px solid rgba(45, 80, 22, 0.15)' }}>
                  <p className="text-[10px] font-bold uppercase tracking-widest mb-2" style={{ color: '#2D5016' }}>{copy.payViaZelle}</p>
                  <p className="text-sm mb-3" style={{ color: '#4b5563' }}>{copy.send} <strong style={{ color: '#2D5016' }}>${total.toFixed(2)}</strong></p>
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl cursor-pointer transition-all hover:scale-[1.02] active:scale-[0.98]"
                    style={{ background: '#2D5016', color: '#ffffff' }}
                    onClick={copyZelleNumber}
                  >
                    <Phone size={16} />
                    <span className="font-semibold text-sm">(941) 330-4713</span>
                  </button>
                  <p className="text-[10px] mt-2" style={{ color: '#6b7280' }}>{copied ? copy.copied : copy.tapToCopy}</p>
                  <p className="text-[11px] mt-3" style={{ color: '#6b7280' }}>
                    {copy.includeInvoice} <strong>{invoice.invoice_number || '—'}</strong> {copy.inMemo}
                  </p>
                </div>

                <div className="text-center">
                  <p className="text-[10px] font-bold uppercase tracking-widest mb-2" style={{ color: '#9ca3af' }}>{copy.otherPaymentMethods}</p>
                  <div className="space-y-1 text-xs" style={{ color: '#6b7280' }}>
                    <div className="flex items-center justify-center gap-2">
                      <CreditCard size={11} />
                      <span>{copy.creditCard}</span>
                    </div>
                    <div className="flex items-center justify-center gap-2">
                      <span className="text-sm">🏦</span>
                      <span>{copy.checkPayable} <strong>Maison Pur LLC</strong></span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="px-4 sm:px-8 pb-4 sm:pb-5 text-center">
            <p className="text-sm italic" style={{ color: '#4A7C2E' }}>{copy.thankYou}</p>
          </div>

          <div className="px-4 sm:px-8 py-4 sm:py-5" style={{ background: '#2D5016' }}>
            <div className="flex flex-col sm:flex-row items-center justify-between gap-1">
              <div className="flex items-center gap-2">
                <Droplets size={14} className="text-white/70" />
                <span className="text-[10px] text-white/70 uppercase tracking-wider font-medium">Cleaning with Integrity and Respect</span>
              </div>
              <span className="text-[10px] text-white/50">Maison Pur LLC · maisonpurusa.com</span>
            </div>
            <p className="text-[9px] text-white/40 mt-2 text-center">{copy.satisfaction}</p>
          </div>
        </div>
      </div>
    </>
  );
}

import { useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { generateInvoicePdf } from '@/lib/invoicePdf';
import { INVOICE_LANGUAGES, type InvoiceLanguage } from '@/lib/invoiceI18n';
import type { Invoice } from '@/hooks/useInvoices';

interface InvoicePdfMenuProps {
  invoice: Invoice;
  compact?: boolean;
}

export function InvoicePdfMenu({ invoice, compact = true }: InvoicePdfMenuProps) {
  const [pendingLanguage, setPendingLanguage] = useState<InvoiceLanguage | null>(null);
  const label = `Download PDF for ${invoice.invoice_number || invoice.client_name}`;

  const handleDownload = async (language: InvoiceLanguage) => {
    if (pendingLanguage) return;
    setPendingLanguage(language);
    try {
      await generateInvoicePdf(invoice, language);
      toast.success('PDF downloaded!');
    } catch {
      toast.error('Could not generate the PDF. Please try again.');
    } finally {
      setPendingLanguage(null);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          size={compact ? 'icon' : 'sm'}
          variant="ghost"
          className={compact ? 'h-7 w-7 rounded-lg' : 'rounded-xl gap-2'}
          aria-label={label}
          title={label}
          disabled={!!pendingLanguage}
        >
          {pendingLanguage ? <Loader2 size={compact ? 13 : 15} className="animate-spin" /> : <Download size={compact ? 13 : 15} />}
          {!compact && 'Download PDF'}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="rounded-xl">
        <DropdownMenuLabel>Download PDF</DropdownMenuLabel>
        {INVOICE_LANGUAGES.map((language) => (
          <DropdownMenuItem
            key={language.code}
            disabled={!!pendingLanguage}
            onSelect={() => { void handleDownload(language.code); }}
            className="cursor-pointer"
          >
            {language.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

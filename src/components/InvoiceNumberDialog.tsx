import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { isValidInvoiceNumber, MAX_INVOICE_NUMBER_LENGTH } from '@/lib/invoiceNumber';
import type { Invoice } from '@/hooks/useInvoices';

interface InvoiceNumberDialogProps {
  invoice: Invoice | null;
  isPending: boolean;
  onClose: () => void;
  onSave: (invoiceNumber: string) => void;
}

export function InvoiceNumberDialog({ invoice, isPending, onClose, onSave }: InvoiceNumberDialogProps) {
  const [invoiceNumber, setInvoiceNumber] = useState('');

  useEffect(() => {
    setInvoiceNumber(invoice?.invoice_number || '');
  }, [invoice]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (isValidInvoiceNumber(invoiceNumber)) onSave(invoiceNumber.trim());
  };

  return (
    <Dialog open={!!invoice} onOpenChange={(open) => { if (!open && !isPending) onClose(); }}>
      <DialogContent className="max-w-sm rounded-2xl">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Edit invoice number</DialogTitle>
            <DialogDescription>
              Update the number shown on the public invoice and PDF{invoice?.client_name ? ` for ${invoice.client_name}` : ''}.
            </DialogDescription>
          </DialogHeader>
          <div className="py-5">
            <Label htmlFor="edit-invoice-number">Invoice number</Label>
            <Input
              id="edit-invoice-number"
              value={invoiceNumber}
              onChange={(event) => setInvoiceNumber(event.target.value)}
              maxLength={MAX_INVOICE_NUMBER_LENGTH}
              required
              autoFocus
              className="mt-2 h-11 rounded-xl font-mono"
            />
          </div>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isPending} className="rounded-xl">Cancel</Button>
            <Button type="submit" disabled={isPending || !isValidInvoiceNumber(invoiceNumber)} className="rounded-xl">
              {isPending ? 'Saving…' : 'Save number'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

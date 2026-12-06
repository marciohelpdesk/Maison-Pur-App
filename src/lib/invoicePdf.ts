import jsPDF from 'jspdf';
import type { Invoice } from '@/hooks/useInvoices';
import { formatInvoiceDate, formatInvoiceServiceDate, getInvoiceCopy, type InvoiceLanguage } from '@/lib/invoiceI18n';

type RGB = [number, number, number];

const C = {
  emerald: [45, 80, 22] as RGB,
  emeraldMid: [74, 124, 46] as RGB,
  emeraldSoft: [239, 244, 234] as RGB,
  cream: [248, 246, 241] as RGB,
  stone900: [28, 25, 23] as RGB,
  stone700: [68, 64, 60] as RGB,
  stone500: [120, 113, 108] as RGB,
  stone300: [214, 211, 209] as RGB,
  stone100: [245, 245, 244] as RGB,
  amber: [180, 83, 9] as RGB,
  white: [255, 255, 255] as RGB,
};

interface LoadedLogo { dataUrl: string; width: number; height: number }

const withTimeout = <T,>(promise: Promise<T>, milliseconds: number): Promise<T | null> =>
  new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), milliseconds);
    promise.then((value) => { clearTimeout(timer); resolve(value); }).catch(() => { clearTimeout(timer); resolve(null); });
  });

const loadLogo = (): Promise<LoadedLogo | null> =>
  withTimeout(new Promise<LoadedLogo | null>((resolve) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const context = canvas.getContext('2d');
        if (!context) return resolve(null);
        context.drawImage(image, 0, 0);
        resolve({ dataUrl: canvas.toDataURL('image/png'), width: image.naturalWidth, height: image.naturalHeight });
      } catch { resolve(null); }
    };
    image.onerror = () => resolve(null);
    image.src = `${window.location.origin}/logo-512.png`;
  }), 5000);

const money = (value: number) => `$${Number(value || 0).toFixed(2)}`;

export async function buildInvoicePdfBlob(invoice: Invoice, language: InvoiceLanguage): Promise<{ blob: Blob; filename: string }> {
  const copy = getInvoiceCopy(language);
  const pdf = new jsPDF('p', 'mm', 'a4');
  const W = pdf.internal.pageSize.getWidth();
  const H = pdf.internal.pageSize.getHeight();
  const M = 16;
  const right = W - M;
  let y = M;

  const setText = (color: RGB) => pdf.setTextColor(color[0], color[1], color[2]);
  const setFill = (color: RGB) => pdf.setFillColor(color[0], color[1], color[2]);
  const setDraw = (color: RGB) => pdf.setDrawColor(color[0], color[1], color[2]);
  const invoiceNumber = invoice.invoice_number || invoice.id.slice(0, 8).toUpperCase();

  const drawFooter = () => {
    setDraw(C.stone300);
    pdf.setLineWidth(0.2);
    pdf.line(M, H - 15, right, H - 15);
    setText(C.stone500);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.text('Maison Pur LLC · maisonpurusa.com · +1 (941) 330-4713', W / 2, H - 10, { align: 'center' });
    pdf.setFontSize(7);
    pdf.text(copy.satisfaction, W / 2, H - 6, { align: 'center', maxWidth: W - M * 2 });
  };

  const drawContinuationHeader = () => {
    setFill(C.emerald);
    pdf.rect(0, 0, W, 3, 'F');
    setText(C.emerald);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(12);
    pdf.text(`${copy.invoice} #${invoiceNumber}`, M, 13);
    y = 22;
  };

  const ensure = (needed: number) => {
    if (y + needed > H - 23) {
      drawFooter();
      pdf.addPage();
      drawContinuationHeader();
    }
  };

  const logo = await loadLogo();
  setFill(C.emerald);
  pdf.rect(0, 0, W, 3, 'F');

  if (logo) {
    const maxWidth = 25;
    const maxHeight = 22;
    const scale = Math.min(maxWidth / logo.width, maxHeight / logo.height);
    const width = logo.width * scale;
    const height = logo.height * scale;
    try { pdf.addImage(logo.dataUrl, 'PNG', M, y + (maxHeight - height) / 2, width, height); } catch { /* Text branding remains available. */ }
  }

  const brandX = M + 30;
  setText(C.stone900);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(18);
  pdf.text('MAISON PUR', brandX, y + 9);
  setText(C.emeraldMid);
  pdf.setFont('helvetica', 'italic');
  pdf.setFontSize(8.5);
  pdf.text('Cleaning with Integrity and Respect', brandX, y + 15);
  setText(C.stone500);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7.5);
  pdf.text('3451 Queens St, Suite 925 · Sarasota, FL 34231', brandX, y + 20);

  setText(C.emerald);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(20);
  pdf.text(copy.invoice, right, y + 9, { align: 'right' });
  pdf.setFontSize(10);
  pdf.text(`#${invoiceNumber}`, right, y + 15, { align: 'right' });
  setText(isPaidColor(invoice.status));
  pdf.setFontSize(8);
  pdf.text(copy[invoice.status === 'paid' ? 'paid' : 'pending'].toUpperCase(), right, y + 20, { align: 'right' });

  y += 30;
  setDraw(C.emerald);
  pdf.setLineWidth(0.5);
  pdf.line(M, y, right, y);
  y += 8;

  const addressLines = invoice.client_address ? pdf.splitTextToSize(invoice.client_address, 92) as string[] : [];
  const billedHeight = Math.max(29, 19 + addressLines.length * 4 + (invoice.client_email ? 4 : 0) + (invoice.client_phone ? 4 : 0));
  setFill(C.cream);
  pdf.roundedRect(M, y, W - M * 2, billedHeight, 3, 3, 'F');
  setFill(C.emerald);
  pdf.rect(M, y, 1.5, billedHeight, 'F');

  setText(C.emeraldMid);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7.5);
  pdf.text(copy.billedTo.toUpperCase(), M + 5, y + 6);
  setText(C.stone900);
  pdf.setFontSize(12);
  pdf.text(invoice.client_name, M + 5, y + 13, { maxWidth: 100 });
  let clientY = y + 18;
  setText(C.stone500);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8.5);
  if (addressLines.length) {
    pdf.text(addressLines, M + 5, clientY);
    clientY += addressLines.length * 4;
  }
  if (invoice.client_email) { pdf.text(invoice.client_email, M + 5, clientY, { maxWidth: 100 }); clientY += 4; }
  if (invoice.client_phone) pdf.text(invoice.client_phone, M + 5, clientY, { maxWidth: 100 });

  const metaX = right - 4;
  setText(C.stone500);
  pdf.setFontSize(7.5);
  pdf.text(copy.issued, metaX, y + 6, { align: 'right' });
  setText(C.stone900);
  pdf.setFontSize(8.5);
  pdf.text(formatInvoiceDate(invoice.created_at, language), metaX, y + 11, { align: 'right' });
  let metaY = y + 18;
  if (invoice.due_date) {
    setText(C.stone500); pdf.setFontSize(7.5); pdf.text(copy.due, metaX, metaY, { align: 'right' });
    setText(C.stone900); pdf.setFontSize(8.5); pdf.text(formatInvoiceDate(invoice.due_date, language), metaX, metaY + 5, { align: 'right' });
    metaY += 11;
  }
  if (invoice.service_date) {
    setText(C.stone500); pdf.setFontSize(7.5); pdf.text(copy.service, metaX, metaY, { align: 'right' });
    setText(C.stone900); pdf.setFontSize(8); pdf.text(formatInvoiceServiceDate(invoice.service_date, language), metaX, metaY + 5, { align: 'right', maxWidth: 65 });
  }

  y += billedHeight + 9;

  const items = [...(invoice.line_items || [])].sort((a, b) => (a.service_date || '').localeCompare(b.service_date || ''));
  if (items.length) {
    const columns = { description: M + 3, date: 109, quantity: 130, rate: 160, amount: right - 3 };
    const drawTableHeader = () => {
      ensure(12);
      setFill(C.emerald);
      pdf.roundedRect(M, y, W - M * 2, 9, 2, 2, 'F');
      setText(C.white);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(7);
      pdf.text(copy.description.toUpperCase(), columns.description, y + 6);
      pdf.text(copy.date.toUpperCase(), columns.date, y + 6, { align: 'center' });
      pdf.text(copy.quantityShort.toUpperCase(), columns.quantity, y + 6, { align: 'center' });
      pdf.text(copy.rate.toUpperCase(), columns.rate, y + 6, { align: 'right' });
      pdf.text(copy.amount.toUpperCase(), columns.amount, y + 6, { align: 'right' });
      y += 12;
    };

    drawTableHeader();
    for (let index = 0; index < items.length; index += 1) {
      const item = items[index];
      const title = item.property_name || item.description || item.service_type;
      const detail = item.property_name ? `${item.description || ''}${item.address ? ` · ${item.address}` : ''}` : '';
      const titleLines = pdf.splitTextToSize(title, 73) as string[];
      const detailLines = detail ? pdf.splitTextToSize(detail, 73) as string[] : [];
      const rowHeight = Math.max(12, 6 + titleLines.length * 4 + detailLines.length * 3.5);
      if (y + rowHeight > H - 55) {
        drawFooter(); pdf.addPage(); drawContinuationHeader(); drawTableHeader();
      }
      if (index % 2 === 0) {
        setFill(C.cream);
        pdf.rect(M, y - 1, W - M * 2, rowHeight, 'F');
      }
      setText(C.stone900);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(8.5);
      pdf.text(titleLines, columns.description, y + 4);
      if (detailLines.length) {
        setText(C.stone500); pdf.setFont('helvetica', 'normal'); pdf.setFontSize(7);
        pdf.text(detailLines, columns.description, y + 4 + titleLines.length * 4);
      }
      setText(C.stone700); pdf.setFont('helvetica', 'normal'); pdf.setFontSize(8);
      pdf.text(item.service_date ? formatInvoiceDate(item.service_date, language, 'P') : '—', columns.date, y + 5, { align: 'center' });
      pdf.text(String(item.quantity || 1), columns.quantity, y + 5, { align: 'center' });
      pdf.text(money(Number(item.rate || item.total)), columns.rate, y + 5, { align: 'right' });
      setText(C.stone900); pdf.setFont('helvetica', 'bold');
      pdf.text(money(Number(item.total || (item.rate * item.quantity))), columns.amount, y + 5, { align: 'right' });
      y += rowHeight;
      setDraw(C.stone300); pdf.setLineWidth(0.15); pdf.line(M, y, right, y);
      y += 2;
    }
  } else if (invoice.description) {
    const lines = pdf.splitTextToSize(invoice.description, W - M * 2 - 10) as string[];
    ensure(15 + lines.length * 4);
    setText(C.emeraldMid); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(8); pdf.text(copy.description.toUpperCase(), M, y);
    setText(C.stone700); pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9); pdf.text(lines, M + 5, y + 8);
    y += 15 + lines.length * 4;
  }

  const subtotal = items.length ? items.reduce((sum, item) => sum + Number(item.total || item.rate * item.quantity), 0) : Number(invoice.amount);
  const tax = Number(invoice.tax) || 0;
  const discount = Number(invoice.discount) || 0;
  ensure(43);
  y += 7;
  const totalLabelX = right - 62;
  const totalValueX = right;
  setText(C.stone500); pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9);
  pdf.text(copy.subtotal, totalLabelX, y, { align: 'right' });
  setText(C.stone900); pdf.text(money(subtotal), totalValueX, y, { align: 'right' });
  y += 6;
  if (tax > 0) {
    setText(C.stone500); pdf.text(copy.ecoFee, totalLabelX, y, { align: 'right' });
    setText(C.stone900); pdf.text(`+${money(tax)}`, totalValueX, y, { align: 'right' }); y += 6;
  }
  if (discount > 0) {
    setText(C.emeraldMid); pdf.text(copy.discount, totalLabelX, y, { align: 'right' });
    pdf.text(`-${money(discount)}`, totalValueX, y, { align: 'right' }); y += 6;
  }
  setDraw(C.emerald); pdf.setLineWidth(0.5); pdf.line(right - 76, y, right, y); y += 7;
  setText(C.emerald); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(10);
  pdf.text(copy.total.toUpperCase(), totalLabelX, y, { align: 'right' });
  pdf.setFontSize(16); pdf.text(money(Number(invoice.amount)), totalValueX, y, { align: 'right' });
  y += 12;

  if (invoice.notes?.trim()) {
    const noteLines = pdf.splitTextToSize(`“${invoice.notes.trim()}”`, W - M * 2 - 12) as string[];
    const noteHeight = 10 + noteLines.length * 4;
    ensure(noteHeight + 5);
    setFill(C.emeraldSoft); pdf.roundedRect(M, y, W - M * 2, noteHeight, 3, 3, 'F');
    setText(C.emeraldMid); pdf.setFont('helvetica', 'italic'); pdf.setFontSize(8.5);
    pdf.text(noteLines, W / 2, y + 7, { align: 'center' });
    y += noteHeight + 7;
  }

  ensure(43);
  if (invoice.status === 'paid') {
    setFill(C.emeraldSoft); pdf.roundedRect(M, y, W - M * 2, 13, 3, 3, 'F');
    setText(C.emerald); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(10);
    pdf.text(copy.paidMessage, W / 2, y + 8, { align: 'center' });
    y += 19;
  } else {
    setFill(C.cream); pdf.roundedRect(M, y, W - M * 2, 35, 3, 3, 'F');
    setText(C.emerald); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(8);
    pdf.text(copy.payViaZelle.toUpperCase(), M + 5, y + 7);
    setText(C.stone700); pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9);
    pdf.text(`${copy.send} ${money(Number(invoice.amount))} +1 (941) 330-4713`, M + 5, y + 14);
    pdf.setFontSize(8);
    pdf.text(`${copy.includeInvoice} ${invoiceNumber} ${copy.inMemo}`, M + 5, y + 20, { maxWidth: W - M * 2 - 10 });
    setText(C.stone500); pdf.setFontSize(7.5);
    pdf.text(copy.creditCard, M + 5, y + 27, { maxWidth: W - M * 2 - 10 });
    pdf.text(`${copy.checkPayable} Maison Pur LLC`, M + 5, y + 32);
    y += 42;
  }

  setText(C.emeraldMid); pdf.setFont('helvetica', 'italic'); pdf.setFontSize(9);
  ensure(8);
  pdf.text(copy.thankYou, W / 2, y, { align: 'center' });
  drawFooter();

  const safeNumber = invoiceNumber.replace(/[^a-zA-Z0-9-_]/g, '-');
  return { blob: pdf.output('blob') as Blob, filename: `invoice-${safeNumber}.pdf` };
}

function isPaidColor(status: string): RGB {
  return status === 'paid' ? C.emerald : C.amber;
}

export async function generateInvoicePdf(invoice: Invoice, language: InvoiceLanguage): Promise<void> {
  const { blob, filename } = await buildInvoicePdfBlob(invoice, language);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

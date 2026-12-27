export const assetUrl = (inputPath) => {
  if (!inputPath) return '';
  const str = String(inputPath).trim();
  if (/^(https?:|data:|blob:)/i.test(str)) return str;
  const base = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL) || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanRel = str.replace(/^\/+/, '');
  // Avoid double-prefixing if path already starts with the base subpath
  const baseNoSlashes = normalizedBase.replace(/^\/+|\/+$/g, '');
  if (baseNoSlashes && cleanRel.startsWith(`${baseNoSlashes}/`)) {
    return `/${cleanRel}`;
  }
  return `${normalizedBase}${cleanRel}`;
};

export const formatINR = (amount) => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
  }).format(num);
};

export const formatDate = (isoString) => {
  if (!isoString) return '—';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
};

export const formatDateTime = (isoString) => {
  if (!isoString) return '—';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
};

// Convert number into Indian Rupee words (Crore, Lakh, Thousand, Hundred)
const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
  'Seventeen', 'Eighteen', 'Nineteen',
];
const TENS = [
  '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety',
];

const twoDigitsToWords = (n) => {
  if (n < 20) return ONES[n];
  return TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : '');
};

const threeDigitsToWords = (n) => {
  const hundred = Math.floor(n / 100);
  const rest = n % 100;
  let result = '';
  if (hundred) result += ONES[hundred] + ' Hundred';
  if (rest) result += (result ? ' ' : '') + twoDigitsToWords(rest);
  return result;
};

export const numberToIndianWords = (amount) => {
  const num = Math.round(Number(amount) || 0);
  if (num === 0) return 'Zero Rupees Only';

  const crore = Math.floor(num / 10000000);
  const lakh = Math.floor((num % 10000000) / 100000);
  const thousand = Math.floor((num % 100000) / 1000);
  const rest = num % 1000;

  const parts = [];
  if (crore) parts.push(threeDigitsToWords(crore) + ' Crore');
  if (lakh) parts.push(twoDigitsToWords(lakh) + ' Lakh');
  if (thousand) parts.push(twoDigitsToWords(thousand) + ' Thousand');
  if (rest) parts.push(threeDigitsToWords(rest));

  return `Rupees ${parts.join(' ')} Only`;
};

export const sanitizePhoneForWhatsApp = (phone, fallback = '918303592860') => {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return fallback;
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith('91')) return digits;
  return digits;
};

export const buildWhatsAppUrl = (phone, message) => {
  const clean = sanitizePhoneForWhatsApp(phone);
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
};

export const buildProductWhatsAppMessage = (product, qty = 1, customNote = '', settings) => {
  const name = settings?.workshopName || 'Suraj Welding, Fabrication & Plumbing Works';
  return [
    `Namaste ${name}!`,
    `I would like to order / enquire about:`,
    `• Product: ${product.name}`,
    `• Qty: ${qty}`,
    `• Listed Price: ${formatINR(product.price)} each`,
    customNote ? `• Custom Size/Note: ${customNote}` : null,
    `Please share availability and fitting charges.`,
  ]
    .filter(Boolean)
    .join('\n');
};

export const buildInvoiceWhatsAppMessage = (invoice, settings) => {
  const shop = settings?.workshopName || 'Suraj Welding, Fabrication & Plumbing Works';
  const itemLines = (invoice.items || [])
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.name} (${item.qty} × ${formatINR(item.unitPrice)}) = ${formatINR(
          item.qty * item.unitPrice
        )}`
    )
    .join('\n');

  return [
    `🧾 *INVOICE - ${shop}*`,
    `Address: ${settings?.address || 'Sawreji, Bhatni Bazar, UP - 274705'}`,
    `Phone: ${settings?.phone || '+91 8303592860'}`,
    `────────────────────`,
    `Invoice No: *${invoice.invoiceNumber}*`,
    `Date: ${formatDate(invoice.issuedAt)}`,
    `Customer: ${invoice.customerName}`,
    `Payment Status: ${invoice.paymentStatus}`,
    `────────────────────`,
    `*Items / Services:*`,
    itemLines,
    `────────────────────`,
    `Subtotal: ${formatINR(invoice.subtotal)}`,
    invoice.customCharge > 0 ? `Labour / Fitting Charge: ${formatINR(invoice.customCharge)}` : null,
    invoice.discount > 0 ? `Discount: -${formatINR(invoice.discount)}` : null,
    invoice.showGst !== false && invoice.gstPercent > 0 && invoice.gstAmount > 0
      ? `GST (${invoice.gstPercent}%): ${formatINR(invoice.gstAmount)}`
      : null,
    `*Grand Total: ${formatINR(invoice.grandTotal)}*`,
    `(${numberToIndianWords(invoice.grandTotal)})`,
    `UPI Payment: ${settings?.upiId || '8303592860@ybl'} (${settings?.upiNumber || '8303592860'})`,
    `────────────────────`,
    `Thank you for your business! View or print your invoice anytime in the "My Orders & Invoices" dashboard.`,
  ]
    .filter(Boolean)
    .join('\n');
};

export const generateOrderId = (existingCount = 0) => {
  const year = new Date().getFullYear();
  const seq = String(existingCount + 101).padStart(4, '0');
  const rand = Math.floor(10 + Math.random() * 89);
  return `ORD-${year}-${seq}${rand}`;
};

export const generateInvoiceNumber = (existingInvoices = []) => {
  const year = new Date().getFullYear();
  const maxNum = existingInvoices.reduce((acc, inv) => {
    const match = String(inv.invoiceNumber || '').match(/(\d+)$/);
    return match ? Math.max(acc, parseInt(match[1], 10)) : acc;
  }, 0);
  return `INV-${year}-${String(maxNum + 1).padStart(4, '0')}`;
};

export const generateQuoteId = (existingCount = 0) => {
  const year = new Date().getFullYear();
  const seq = String(existingCount + 21).padStart(3, '0');
  const rand = Math.floor(10 + Math.random() * 89);
  return `QT-${year}-${seq}${rand}`;
};

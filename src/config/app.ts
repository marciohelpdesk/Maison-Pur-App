/**
 * Endereço público do app (usado nos links compartilhados de relatórios,
 * invoices, estimates, etc.).
 *
 * Defina VITE_APP_URL no ambiente de deploy (ex.: https://app.maisonpur.com)
 * para trocar de domínio sem mexer no código. Sem a variável, mantém o
 * domínio atual do Lovable.
 */
export const APP_URL: string = (
  import.meta.env.VITE_APP_URL || 'https://maisonpur.lovable.app'
).replace(/\/+$/, '');

/** Monta um link público completo, ex.: appUrl(`/invoice/${token}`) */
export const appUrl = (path: string): string =>
  `${APP_URL}${path.startsWith('/') ? path : `/${path}`}`;

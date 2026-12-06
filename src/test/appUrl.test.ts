import { describe, it, expect } from 'vitest';
import { APP_URL, appUrl } from '@/config/app';

describe('appUrl', () => {
  it('usa o domínio padrão sem barra final', () => {
    expect(APP_URL.endsWith('/')).toBe(false);
  });

  it('monta links públicos com e sem barra inicial', () => {
    expect(appUrl('/invoice/abc')).toBe(`${APP_URL}/invoice/abc`);
    expect(appUrl('r/xyz')).toBe(`${APP_URL}/r/xyz`);
  });
});

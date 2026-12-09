export const VIETQR_BANKS = [
  { code: 'VCB', name: 'Vietcombank' },
  { code: 'TCB', name: 'Techcombank' },
  { code: 'MB', name: 'MBBank' },
  { code: 'BIDV', name: 'BIDV' },
  { code: 'ICB', name: 'VietinBank' },
  { code: 'ACB', name: 'ACB' },
  { code: 'VPB', name: 'VPBank' },
  { code: 'TPB', name: 'TPBank' },
  { code: 'STB', name: 'Sacombank' },
  { code: 'VIB', name: 'VIB' },
];

export function buildVietQRUrl(bankCode: string, accountNumber: string, accountHolder: string, note = 'Mung cuoi'): string {
  const bank = bankCode.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
  const acc = accountNumber.replace(/[^A-Za-z0-9]/g, '');
  if (!bank || !acc) return '';
  const qs = new URLSearchParams({
    accountName: accountHolder.trim().toUpperCase(),
    addInfo: note.trim(),
  });
  return `https://img.vietqr.io/image/${bank}-${acc}-compact2.png?${qs.toString()}`;
}

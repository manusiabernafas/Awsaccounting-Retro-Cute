import type {
  Account,
  AIDraftJournal,
  InvoiceItem,
  JournalEntry,
  KopLaporan,
  ProfitAndLossSummary,
  TrialBalanceRow,
} from './types';

export const CHART_OF_ACCOUNTS: Account[] = [
  { code: '101', name: 'Kas & Bank', type: 'Aset', normalBalance: 'debit' },
  { code: '102', name: 'Piutang Usaha', type: 'Aset', normalBalance: 'debit' },
  { code: '201', name: 'Utang Usaha', type: 'Kewajiban', normalBalance: 'kredit' },
  { code: '301', name: 'Modal Disetor', type: 'Ekuitas', normalBalance: 'kredit' },
  { code: '401', name: 'Pendapatan Usaha', type: 'Pendapatan', normalBalance: 'kredit' },
  { code: '501', name: 'Beban Operasional', type: 'Beban', normalBalance: 'debit' },
  { code: '502', name: 'Beban Gaji', type: 'Beban', normalBalance: 'debit' },
];

export const ACCOUNT_MAP: Record<string, Account> = Object.fromEntries(
  CHART_OF_ACCOUNTS.map((acc) => [acc.code, acc])
);

export function formatRupiah(amount: number): string {
  const isNegative = amount < 0;
  const absVal = Math.round(Math.abs(amount));
  const formatted = new Intl.NumberFormat('id-ID').format(absVal);
  return `${isNegative ? '-Rp ' : 'Rp '}${formatted}`;
}

export function formatDateID(dateStr: string): string {
  if (!dateStr) return '-';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export function formatTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatLongDateID(date = new Date()): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export const INITIAL_JOURNALS: JournalEntry[] = [
  {
    id: 'jrn-001',
    date: '2026-12-01',
    reference: 'JU-2026-001',
    description: 'Setoran modal awal pendirian usaha ke rekening bank perusahaan',
    source: 'manual',
    createdAt: '2026-12-01T08:30:00.000Z',
    lines: [
      { id: 'l-1a', accountCode: '101', debit: 85000000, credit: 0 },
      { id: 'l-1b', accountCode: '301', debit: 0, credit: 85000000 },
    ],
  },
  {
    id: 'jrn-002',
    date: '2026-12-04',
    reference: 'JU-2026-002',
    description: 'Penerimaan pembayaran termin jasa konsultasi PT Sinar Abadi',
    source: 'manual',
    createdAt: '2026-12-04T10:15:00.000Z',
    lines: [
      { id: 'l-2a', accountCode: '101', debit: 32500000, credit: 0 },
      { id: 'l-2b', accountCode: '401', debit: 0, credit: 32500000 },
    ],
  },
  {
    id: 'jrn-003',
    date: '2026-12-07',
    reference: 'JU-2026-003',
    description: 'Pencatatan tagihan invoice jasa sistem ERP ke CV Karya Mandiri',
    source: 'invoice',
    createdAt: '2026-12-07T14:00:00.000Z',
    lines: [
      { id: 'l-3a', accountCode: '102', debit: 18500000, credit: 0 },
      { id: 'l-3b', accountCode: '401', debit: 0, credit: 18500000 },
    ],
  },
  {
    id: 'jrn-004',
    date: '2026-12-10',
    reference: 'JU-2026-004',
    description: 'Pembayaran beban sewa kantor, listrik, dan internet bulanan',
    source: 'manual',
    createdAt: '2026-12-10T11:20:00.000Z',
    lines: [
      { id: 'l-4a', accountCode: '501', debit: 6250000, credit: 0 },
      { id: 'l-4b', accountCode: '101', debit: 0, credit: 6250000 },
    ],
  },
  {
    id: 'jrn-005',
    date: '2026-12-12',
    reference: 'JU-2026-005',
    description: 'Pembelian layanan cloud server & lisensi software secara kredit',
    source: 'invoice',
    createdAt: '2026-12-12T09:45:00.000Z',
    lines: [
      { id: 'l-5a', accountCode: '501', debit: 4200000, credit: 0 },
      { id: 'l-5b', accountCode: '201', debit: 0, credit: 4200000 },
    ],
  },
  {
    id: 'jrn-006',
    date: '2026-12-15',
    reference: 'JU-2026-006',
    description: 'Pembayaran gaji dan tunjangan tim operasional bulan Desember',
    source: 'manual',
    createdAt: '2026-12-15T16:10:00.000Z',
    lines: [
      { id: 'l-6a', accountCode: '502', debit: 16500000, credit: 0 },
      { id: 'l-6b', accountCode: '101', debit: 0, credit: 16500000 },
    ],
  },
];

export const INITIAL_INVOICES: InvoiceItem[] = [
  {
    id: 'inv-001',
    invoiceNumber: 'INV/2026/12/001',
    kind: 'piutang',
    partyName: 'PT Sinar Abadi Sejahtera',
    description: 'Implementasi Modul Keuangan & Pelatihan Staf',
    issueDate: '2026-12-01',
    dueDate: '2026-12-15',
    amount: 32500000,
    status: 'Lunas',
  },
  {
    id: 'inv-002',
    invoiceNumber: 'INV/2026/12/002',
    kind: 'piutang',
    partyName: 'CV Karya Mandiri Teknika',
    description: 'Langganan Sistem ERP Tahunan & Integrasi Pajak',
    issueDate: '2026-12-07',
    dueDate: '2026-12-21',
    amount: 18500000,
    status: 'Menunggu',
  },
  {
    id: 'inv-003',
    invoiceNumber: 'INV/2026/11/019',
    kind: 'piutang',
    partyName: 'PT Graha Logistik Nusantara',
    description: 'Jasa Audit Pembukuan Kuartal IV',
    issueDate: '2026-11-20',
    dueDate: '2026-12-05',
    amount: 9750000,
    status: 'Jatuh Tempo',
  },
  {
    id: 'bill-001',
    invoiceNumber: 'BILL/AWS-CLD/884',
    kind: 'utang',
    partyName: 'PT Awan Infrastruktur Indonesia',
    description: 'Sewa Server Produksi & Backup Terenkripsi Desember',
    issueDate: '2026-12-12',
    dueDate: '2026-12-26',
    amount: 4200000,
    status: 'Menunggu',
  },
  {
    id: 'bill-002',
    invoiceNumber: 'BILL/PLN-NET/204',
    kind: 'utang',
    partyName: 'Gedung Graha Sentosa & Utilitas',
    description: 'Tagihan Listrik, Air, dan Internet Fiber Kantor',
    issueDate: '2026-12-03',
    dueDate: '2026-12-10',
    amount: 6250000,
    status: 'Lunas',
  },
];

export const INITIAL_KOP_LAPORAN: KopLaporan = {
  logoBase64: null,
  logoPosition: 'left',
  companyName: 'PT Nusantara Digital Solusi',
  businessField: 'Konsultan Keuangan, Pajak & Pengembangan Sistem ERP',
  address: 'Jl. Jenderal Sudirman Kav. 52-53, SCBD Lot 10, Jakarta Selatan 12190',
  phone: '(021) 555-0189 / +62 811-9000-2026',
  email: 'finance@nusantaradigital.co.id',
  website: 'https://nusantaradigital.co.id',
  npwp: '01.234.567.8-012.000',
  city: 'Jakarta',
  signerTitle: 'Direktur Keuangan',
  signerName: 'Andi Pratama, S.E., Ak.',
};

export function computeTrialBalance(journals: JournalEntry[]): TrialBalanceRow[] {
  const totals: Record<string, { debit: number; credit: number }> = {};
  for (const acc of CHART_OF_ACCOUNTS) {
    totals[acc.code] = { debit: 0, credit: 0 };
  }

  for (const entry of journals) {
    for (const line of entry.lines) {
      if (!totals[line.accountCode]) {
        totals[line.accountCode] = { debit: 0, credit: 0 };
      }
      totals[line.accountCode].debit += Number(line.debit) || 0;
      totals[line.accountCode].credit += Number(line.credit) || 0;
    }
  }

  return CHART_OF_ACCOUNTS.map((account) => {
    const totalDebit = totals[account.code]?.debit ?? 0;
    const totalCredit = totals[account.code]?.credit ?? 0;
    const net = totalDebit - totalCredit;

    return {
      account,
      totalDebit,
      totalCredit,
      endingDebit: net > 0 ? net : 0,
      endingCredit: net < 0 ? Math.abs(net) : 0,
    };
  });
}

export function computeProfitAndLoss(journals: JournalEntry[]): ProfitAndLossSummary {
  const trial = computeTrialBalance(journals);
  const revenues: Array<{ account: Account; amount: number }> = [];
  const expenses: Array<{ account: Account; amount: number }> = [];

  for (const row of trial) {
    if (row.account.type === 'Pendapatan') {
      const amount = row.totalCredit - row.totalDebit;
      revenues.push({ account: row.account, amount });
    } else if (row.account.type === 'Beban') {
      const amount = row.totalDebit - row.totalCredit;
      expenses.push({ account: row.account, amount });
    }
  }

  const totalRevenue = revenues.reduce((sum, item) => sum + item.amount, 0);
  const totalExpense = expenses.reduce((sum, item) => sum + item.amount, 0);

  return {
    revenues,
    expenses,
    totalRevenue,
    totalExpense,
    netProfit: totalRevenue - totalExpense,
  };
}

export function computeDashboardMetrics(journals: JournalEntry[]) {
  const trial = computeTrialBalance(journals);
  const pnl = computeProfitAndLoss(journals);

  const cashRow = trial.find((r) => r.account.code === '101');
  const receivableRow = trial.find((r) => r.account.code === '102');
  const payableRow = trial.find((r) => r.account.code === '201');

  const cashBalance = cashRow ? cashRow.totalDebit - cashRow.totalCredit : 0;
  const receivableBalance = receivableRow
    ? receivableRow.totalDebit - receivableRow.totalCredit
    : 0;
  const payableBalance = payableRow
    ? payableRow.totalCredit - payableRow.totalDebit
    : 0;

  const categoryComparison = [
    {
      label: 'Pendapatan Usaha',
      code: '401',
      amount: pnl.revenues.find((r) => r.account.code === '401')?.amount ?? 0,
      kind: 'income' as const,
    },
    {
      label: 'Beban Operasional',
      code: '501',
      amount: pnl.expenses.find((e) => e.account.code === '501')?.amount ?? 0,
      kind: 'expense' as const,
    },
    {
      label: 'Beban Gaji',
      code: '502',
      amount: pnl.expenses.find((e) => e.account.code === '502')?.amount ?? 0,
      kind: 'expense' as const,
    },
    {
      label: 'Laba Bersih',
      code: 'NET',
      amount: Math.max(0, pnl.netProfit),
      kind: 'net' as const,
    },
  ];

  return {
    cashBalance,
    receivableBalance,
    payableBalance,
    totalRevenue: pnl.totalRevenue,
    totalExpense: pnl.totalExpense,
    netProfit: pnl.netProfit,
    categoryComparison,
  };
}

export function extractAmountFromText(text: string): number {
  const lower = text.toLowerCase();

  // Match patterns like "1.5 juta", "2,5 jt", "150 ribu", "500 rb", "1.500.000"
  const unitMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*(juta|jt|miliar|m|ribu|rb|k)\b/);
  if (unitMatch) {
    const rawNum = unitMatch[1].replace(/\./g, '').replace(',', '.');
    const val = parseFloat(rawNum);
    const unit = unitMatch[2];
    if (!Number.isNaN(val)) {
      if (unit === 'juta' || unit === 'jt') return Math.round(val * 1_000_000);
      if (unit === 'miliar' || unit === 'm') return Math.round(val * 1_000_000_000);
      if (unit === 'ribu' || unit === 'rb' || unit === 'k') return Math.round(val * 1_000);
    }
  }

  // Match explicit formatted numbers e.g. 1.500.000 or 1500000
  const numberMatches = lower.match(/(?:rp\.?\s*)?(\d{1,3}(?:\.\d{3})+|\d{4,})/g);
  if (numberMatches && numberMatches.length > 0) {
    const cleaned = numberMatches[0].replace(/[^\d]/g, '');
    const parsed = parseInt(cleaned, 10);
    if (!Number.isNaN(parsed) && parsed > 0) return parsed;
  }

  return 1000000;
}

export function parseTransactionLocally(prompt: string): AIDraftJournal {
  const cleanPrompt = prompt.trim();
  const lower = cleanPrompt.toLowerCase();
  const amount = extractAmountFromText(cleanPrompt);
  const today = formatTodayISO();
  const refSuffix = String(Math.floor(100 + Math.random() * 899));

  let debitCode = '501';
  let creditCode = '101';
  let reasoning =
    'Transaksi diklasifikasikan sebagai beban operasional dibayar melalui kas/bank.';

  if (lower.includes('gaji') || lower.includes('upah') || lower.includes('tunjangan') || lower.includes('payroll')) {
    debitCode = '502';
    creditCode = lower.includes('utang') || lower.includes('kredit') ? '201' : '101';
    reasoning = 'Pembayaran kompensasi karyawan dicatat ke Beban Gaji (502) di sisi Debit.';
  } else if (lower.includes('modal') || lower.includes('investasi') || lower.includes('setor')) {
    debitCode = '101';
    creditCode = '301';
    reasoning = 'Penambahan dana pemilik dicatat sebagai Kas & Bank (101) Debit dan Modal Disetor (301) Kredit.';
  } else if (
    lower.includes('terima') ||
    lower.includes('pendapatan') ||
    lower.includes('penjualan') ||
    lower.includes('omzet') ||
    lower.includes('klien') ||
    lower.includes('fee')
  ) {
    if (lower.includes('piutang') || lower.includes('pelunasan')) {
      if (lower.includes('pelunasan') || lower.includes('lunas') || lower.includes('dibayar')) {
        debitCode = '101';
        creditCode = '102';
        reasoning = 'Pelunasan piutang menambah Kas & Bank (101) dan mengurangi Piutang Usaha (102).';
      } else {
        debitCode = '102';
        creditCode = '401';
        reasoning = 'Penjualan kredit dicatat sebagai Piutang Usaha (102) Debit dan Pendapatan Usaha (401) Kredit.';
      }
    } else if (lower.includes('kredit') || lower.includes('tempo') || lower.includes('tagih')) {
      debitCode = '102';
      creditCode = '401';
      reasoning = 'Tagihan penjualan kredit menambah Piutang Usaha (102) dan Pendapatan Usaha (401).';
    } else {
      debitCode = '101';
      creditCode = '401';
      reasoning = 'Penerimaan pendapatan tunai menambah Kas & Bank (101) dan Pendapatan Usaha (401).';
    }
  } else if (lower.includes('bayar utang') || lower.includes('lunasi utang') || lower.includes('pelunasan utang')) {
    debitCode = '201';
    creditCode = '101';
    reasoning = 'Pembayaran kewajiban mengurangi Utang Usaha (201) di Debit dan Kas & Bank (101) di Kredit.';
  } else if (lower.includes('kredit') || lower.includes('utang') || lower.includes('tempo')) {
    debitCode = '501';
    creditCode = '201';
    reasoning = 'Pembelian operasional secara kredit dicatat sebagai Beban Operasional (501) dan Utang Usaha (201).';
  }

  const formattedDesc =
    cleanPrompt.charAt(0).toUpperCase() + cleanPrompt.slice(1);

  return {
    date: today,
    description: formattedDesc,
    reference: `AI-${refSuffix}`,
    lines: [
      { accountCode: debitCode, debit: amount, credit: 0 },
      { accountCode: creditCode, debit: 0, credit: amount },
    ],
    reasoning,
    mode: 'local',
  };
}

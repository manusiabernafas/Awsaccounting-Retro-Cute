export type AccountType = 'Aset' | 'Kewajiban' | 'Ekuitas' | 'Pendapatan' | 'Beban';

export interface Account {
  code: string;
  name: string;
  type: AccountType;
  normalBalance: 'debit' | 'kredit';
}

export interface JournalLine {
  id: string;
  accountCode: string;
  debit: number;
  credit: number;
}

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  reference: string;
  description: string;
  lines: JournalLine[];
  source?: 'manual' | 'ai' | 'invoice';
  createdAt: string;
}

export type InvoiceKind = 'piutang' | 'utang';

export type InvoiceStatus = 'Lunas' | 'Menunggu' | 'Jatuh Tempo';

export interface InvoiceItem {
  id: string;
  invoiceNumber: string;
  kind: InvoiceKind;
  partyName: string;
  description: string;
  issueDate: string;
  dueDate: string;
  amount: number;
  status: InvoiceStatus;
}

export interface KopLaporan {
  logoBase64: string | null;
  logoPosition: 'left' | 'center';
  companyName: string;
  businessField: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  npwp: string;
  city: string;
  signerTitle: string;
  signerName: string;
}

export type NavTab = 'ringkasan' | 'jurnal' | 'invoice' | 'laporan' | 'kop';

export interface AIDraftJournal {
  date: string;
  description: string;
  reference: string;
  lines: Array<{
    accountCode: string;
    debit: number;
    credit: number;
  }>;
  reasoning: string;
  mode: 'ai' | 'local';
}

export interface TrialBalanceRow {
  account: Account;
  totalDebit: number;
  totalCredit: number;
  endingDebit: number;
  endingCredit: number;
}

export interface ProfitAndLossSummary {
  revenues: Array<{ account: Account; amount: number }>;
  expenses: Array<{ account: Account; amount: number }>;
  totalRevenue: number;
  totalExpense: number;
  netProfit: number;
}

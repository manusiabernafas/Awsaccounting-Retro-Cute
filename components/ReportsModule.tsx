'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  FileDown,
  FileSpreadsheet,
  Printer,
  Settings,
} from 'lucide-react';
import type { InvoiceItem, JournalEntry, KopLaporan, NavTab } from '@/lib/types';
import {
  computeProfitAndLoss,
  computeTrialBalance,
  formatLongDateID,
  formatRupiah,
} from '@/lib/accounting-data';
import { exportToExcel, exportToPdf } from '@/lib/export-utils';
import KopPreview from './KopPreview';

interface ReportsModuleProps {
  journals: JournalEntry[];
  invoices: InvoiceItem[];
  kopLaporan: KopLaporan;
  onNavigateTab: (tab: NavTab) => void;
}

type ReportSubTab = 'laba-rugi' | 'neraca-saldo';

export default function ReportsModule({
  journals,
  invoices,
  kopLaporan,
  onNavigateTab,
}: ReportsModuleProps) {
  const [subTab, setSubTab] = useState<ReportSubTab>('laba-rugi');
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);

  const pnl = computeProfitAndLoss(journals);
  const trialBalance = computeTrialBalance(journals);
  const totalEndingDebit = trialBalance.reduce((s, r) => s + r.endingDebit, 0);
  const totalEndingCredit = trialBalance.reduce((s, r) => s + r.endingCredit, 0);

  const handleExportExcel = () => {
    const filename = exportToExcel({ journals, invoices, kopLaporan });
    setExportSuccess(`File Excel "${filename}" berhasil diunduh.`);
    setTimeout(() => setExportSuccess(null), 4000);
  };

  const handleExportPdf = (section: 'all' | 'laba-rugi' | 'neraca-saldo') => {
    const filename = exportToPdf({ journals, kopLaporan, section });
    setExportSuccess(`File PDF "${filename}" berhasil diunduh.`);
    setTimeout(() => setExportSuccess(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Header & Export Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 no-print">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#141416] tracking-tight">
            Laporan Keuangan &amp; Export
          </h2>
          <p className="text-sm text-[#5C5F66] mt-0.5">
            Dihitung otomatis dari Jurnal Umum, lengkap dengan Custom Kop Laporan resmi perusahaan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigateTab('kop')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium text-[#0B2524] bg-white border border-slate-200 hover:bg-[#E6F7F5] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Settings className="w-4 h-4 text-[#0D9488]" />
            <span>Atur Kop Laporan</span>
          </button>

          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-[#0B2524] bg-[#E6F7F5] border border-[#0D9488]/30 hover:bg-[#5EEAD4]/40 transition-colors cursor-pointer whitespace-nowrap"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#0D9488]" />
            <span>Export Excel (.xlsx)</span>
          </button>

          <button
            type="button"
            onClick={() => handleExportPdf('all')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] transition-colors cursor-pointer whitespace-nowrap"
          >
            <FileDown className="w-4 h-4" />
            <span>Export PDF (.pdf)</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium text-[#5C5F66] bg-white border border-slate-200 hover:text-[#141416] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak</span>
          </button>
        </div>
      </div>

      {exportSuccess && (
        <div className="no-print flex items-center gap-2 px-4 py-3 rounded-xl bg-[#E6F7F5] border border-[#0D9488]/30 text-sm font-medium text-[#0B2524]">
          <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0" />
          <span>{exportSuccess}</span>
        </div>
      )}

      {/* Report Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg">
          <button
            type="button"
            onClick={() => setSubTab('laba-rugi')}
            className={`px-4 py-2 rounded-md text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'laba-rugi'
                ? 'bg-[#0D9488] text-white'
                : 'text-[#5C5F66] hover:text-[#141416]'
            }`}
          >
            Laba Rugi
          </button>
          <button
            type="button"
            onClick={() => setSubTab('neraca-saldo')}
            className={`px-4 py-2 rounded-md text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'neraca-saldo'
                ? 'bg-[#0D9488] text-white'
                : 'text-[#5C5F66] hover:text-[#141416]'
            }`}
          >
            Neraca Saldo
          </button>
        </div>

        <button
          type="button"
          onClick={() => handleExportPdf(subTab)}
          className="text-xs font-semibold text-[#0D9488] hover:underline cursor-pointer"
        >
          Unduh PDF khusus {subTab === 'laba-rugi' ? 'Laba Rugi' : 'Neraca Saldo'}
        </button>
      </div>

      {/* Formal Printable Report Sheet with Custom Kop Laporan */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-10 shadow-sm">
        {/* Live Custom Kop Laporan Header */}
        <KopPreview kop={kopLaporan} />

        {/* Document Heading */}
        <div className="mt-7 mb-6 text-center">
          <h3 className="text-lg sm:text-xl font-bold text-[#0B2524] tracking-tight">
            {subTab === 'laba-rugi'
              ? 'LAPORAN LABA RUGI (INCOME STATEMENT)'
              : 'NERACA SALDO (TRIAL BALANCE)'}
          </h3>
          <p className="text-xs text-[#5C5F66] mt-1">
            Per Tanggal {formatLongDateID()} · Mata Uang: Rupiah (IDR)
          </p>
        </div>

        {subTab === 'laba-rugi' ? (
          <div className="space-y-6">
            {/* Pendapatan Section */}
            <div>
              <h4 className="text-xs font-bold text-[#0D9488] pb-2 border-b border-slate-200">
                Pendapatan Usaha
              </h4>
              <table className="w-full text-sm mt-2">
                <tbody>
                  {pnl.revenues.map((item) => (
                    <tr
                      key={item.account.code}
                      className="border-b border-slate-100"
                    >
                      <td className="py-2.5 text-[#5C5F66] w-20 tabular-nums">
                        {item.account.code}
                      </td>
                      <td className="py-2.5 text-[#141416] font-medium">
                        {item.account.name}
                      </td>
                      <td className="py-2.5 text-right font-semibold text-[#141416] tabular-nums">
                        {formatRupiah(item.amount)}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-[#F8FAF9] font-bold">
                    <td className="py-2.5 px-2" colSpan={2}>
                      Total Pendapatan
                    </td>
                    <td className="py-2.5 px-2 text-right text-[#10B981] tabular-nums">
                      {formatRupiah(pnl.totalRevenue)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Beban Section */}
            <div>
              <h4 className="text-xs font-bold text-[#0B2524] pb-2 border-b border-slate-200">
                Beban Operasional &amp; Gaji
              </h4>
              <table className="w-full text-sm mt-2">
                <tbody>
                  {pnl.expenses.map((item) => (
                    <tr
                      key={item.account.code}
                      className="border-b border-slate-100"
                    >
                      <td className="py-2.5 text-[#5C5F66] w-20 tabular-nums">
                        {item.account.code}
                      </td>
                      <td className="py-2.5 text-[#141416] font-medium">
                        {item.account.name}
                      </td>
                      <td className="py-2.5 text-right font-semibold text-[#141416] tabular-nums">
                        {formatRupiah(item.amount)}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-[#F8FAF9] font-bold">
                    <td className="py-2.5 px-2" colSpan={2}>
                      Total Beban
                    </td>
                    <td className="py-2.5 px-2 text-right text-[#EF4444] tabular-nums">
                      {formatRupiah(pnl.totalExpense)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Net Profit Summary Row */}
            <div className="rounded-xl bg-[#E6F7F5] border border-[#0D9488]/30 px-4 py-3.5 flex items-center justify-between">
              <span className="text-sm sm:text-base font-bold text-[#0B2524]">
                Laba / (Rugi) Bersih Periode Berjalan
              </span>
              <span
                className={`text-base sm:text-lg font-bold tabular-nums ${
                  pnl.netProfit >= 0 ? 'text-[#0D9488]' : 'text-[#EF4444]'
                }`}
              >
                {formatRupiah(pnl.netProfit)}
              </span>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#0D9488] text-white text-xs">
                  <th className="text-left py-3 px-3 font-semibold rounded-tl-lg">
                    Kode
                  </th>
                  <th className="text-left py-3 px-3 font-semibold">Nama Akun</th>
                  <th className="text-left py-3 px-3 font-semibold">Tipe</th>
                  <th className="text-right py-3 px-3 font-semibold">
                    Mutasi Debit
                  </th>
                  <th className="text-right py-3 px-3 font-semibold">
                    Mutasi Kredit
                  </th>
                  <th className="text-right py-3 px-3 font-semibold">
                    Saldo Debit
                  </th>
                  <th className="text-right py-3 px-3 font-semibold rounded-tr-lg">
                    Saldo Kredit
                  </th>
                </tr>
              </thead>
              <tbody>
                {trialBalance.map((row) => (
                  <tr
                    key={row.account.code}
                    className="border-b border-slate-100 hover:bg-[#F8FAF9]"
                  >
                    <td className="py-2.5 px-3 font-semibold text-[#0D9488] tabular-nums">
                      {row.account.code}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-[#141416]">
                      {row.account.name}
                    </td>
                    <td className="py-2.5 px-3 text-[#5C5F66]">
                      {row.account.type}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-[#5C5F66]">
                      {row.totalDebit > 0 ? formatRupiah(row.totalDebit) : '-'}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-[#5C5F66]">
                      {row.totalCredit > 0 ? formatRupiah(row.totalCredit) : '-'}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-[#141416]">
                      {row.endingDebit > 0 ? formatRupiah(row.endingDebit) : '-'}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-[#141416]">
                      {row.endingCredit > 0
                        ? formatRupiah(row.endingCredit)
                        : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-[#E6F7F5] border-t-2 border-[#0D9488] font-bold text-[#0B2524]">
                  <td className="py-3 px-3" colSpan={5}>
                    TOTAL NERACA SALDO
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums">
                    {formatRupiah(totalEndingDebit)}
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums">
                    {formatRupiah(totalEndingCredit)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}

        {/* Signature Block Preview at Bottom Right */}
        <div className="mt-10 pt-4 border-t border-slate-100 flex justify-end">
          <div className="w-60 text-left text-xs text-[#141416]">
            <p>
              {kopLaporan.city || 'Jakarta'}, {formatLongDateID()}
            </p>
            <p className="text-[#5C5F66] mt-0.5">
              {kopLaporan.signerTitle || 'Direktur Keuangan'}
            </p>
            <div className="h-14" />
            <p className="font-bold border-b border-[#0B2524] pb-1 inline-block min-w-[190px]">
              {kopLaporan.signerName || 'Nama Penanggung Jawab'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import React from 'react';
import {
  ArrowRight,
  Banknote,
  Receipt,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import type { InvoiceItem, JournalEntry, NavTab } from '@/lib/types';
import {
  ACCOUNT_MAP,
  computeDashboardMetrics,
  formatDateID,
  formatRupiah,
} from '@/lib/accounting-data';

interface DashboardModuleProps {
  journals: JournalEntry[];
  invoices: InvoiceItem[];
  onNavigateTab: (tab: NavTab) => void;
}

export default function DashboardModule({
  journals,
  invoices,
  onNavigateTab,
}: DashboardModuleProps) {
  const metrics = computeDashboardMetrics(journals);
  const maxChartVal = Math.max(
    1,
    ...metrics.categoryComparison.map((item) => item.amount)
  );

  const pendingReceivables = invoices
    .filter((i) => i.kind === 'piutang' && i.status !== 'Lunas')
    .reduce((s, i) => s + i.amount, 0);
  const pendingPayables = invoices
    .filter((i) => i.kind === 'utang' && i.status !== 'Lunas')
    .reduce((s, i) => s + i.amount, 0);
  const overdueCount = invoices.filter((i) => i.status === 'Jatuh Tempo').length;

  const recentJournals = [...journals]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#141416] tracking-tight">
            Ringkasan Keuangan
          </h2>
          <p className="text-sm text-[#5C5F66] mt-0.5">
            Ikhtisar posisi kas, pendapatan, beban, dan laba bersih secara real-time dari Buku Besar.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigateTab('laporan')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-[#0D9488] bg-[#E6F7F5] hover:bg-[#5EEAD4]/40 transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>Lihat Laporan &amp; Export</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Total Kas & Bank */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#5C5F66]">
              Total Kas &amp; Bank
            </span>
            <Wallet className="w-4 h-4 text-[#0D9488]" />
          </div>
          <p className="mt-3 text-2xl font-bold text-[#141416] tabular-nums tracking-tight">
            {formatRupiah(metrics.cashBalance)}
          </p>
          <p className="mt-1.5 text-xs text-[#5C5F66]">
            Akun 101 · Saldo likuid aktif
          </p>
        </div>

        {/* KPI 2: Total Pendapatan */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#5C5F66]">
              Total Pendapatan
            </span>
            <TrendingUp className="w-4 h-4 text-[#10B981]" />
          </div>
          <p className="mt-3 text-2xl font-bold text-[#10B981] tabular-nums tracking-tight">
            {formatRupiah(metrics.totalRevenue)}
          </p>
          <p className="mt-1.5 text-xs text-[#5C5F66]">
            Akun 401 · Pendapatan usaha tercatat
          </p>
        </div>

        {/* KPI 3: Total Beban */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#5C5F66]">
              Total Beban
            </span>
            <TrendingDown className="w-4 h-4 text-[#EF4444]" />
          </div>
          <p className="mt-3 text-2xl font-bold text-[#EF4444] tabular-nums tracking-tight">
            {formatRupiah(metrics.totalExpense)}
          </p>
          <p className="mt-1.5 text-xs text-[#5C5F66]">
            Operasional (501) &amp; Gaji (502)
          </p>
        </div>

        {/* KPI 4: Laba Bersih */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#5C5F66]">
              Laba Bersih
            </span>
            <Banknote className="w-4 h-4 text-[#0D9488]" />
          </div>
          <p
            className={`mt-3 text-2xl font-bold tabular-nums tracking-tight ${
              metrics.netProfit >= 0 ? 'text-[#0D9488]' : 'text-[#EF4444]'
            }`}
          >
            {formatRupiah(metrics.netProfit)}
          </p>
          <p className="mt-1.5 text-xs text-[#5C5F66]">
            {metrics.netProfit >= 0 ? 'Surplus operasional' : 'Defisit operasional'}
          </p>
        </div>
      </div>

      {/* Main Analytics Row: Responsive SVG Bar Chart + AR/AP Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {/* SVG Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-base font-bold text-[#141416]">
                Perbandingan Pendapatan vs Beban per Kategori
              </h3>
              <p className="text-xs text-[#5C5F66] mt-0.5">
                Distribusi kinerja akun laba rugi periode berjalan
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-[#5C5F66]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#10B981]" />
                Pendapatan
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#EF4444]" />
                Beban
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#0D9488]" />
                Laba Bersih
              </span>
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox="0 0 640 240"
              className="w-full min-w-[460px] h-56"
              role="img"
              aria-label="Grafik batang perbandingan pendapatan dan beban per kategori"
            >
              {/* Horizontal Grid Lines */}
              {[0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = 190 - ratio * 150;
                const val = Math.round((maxChartVal * ratio) / 1_000_000);
                return (
                  <g key={ratio}>
                    <line
                      x1="56"
                      y1={y}
                      x2="620"
                      y2={y}
                      stroke="#E2E8F0"
                      strokeDasharray="4 4"
                      strokeWidth="1"
                    />
                    <text
                      x="48"
                      y={y + 4}
                      textAnchor="end"
                      className="fill-[#5C5F66] text-[10px]"
                    >
                      {val}jt
                    </text>
                  </g>
                );
              })}

              {/* Baseline */}
              <line
                x1="56"
                y1="190"
                x2="620"
                y2="190"
                stroke="#0B2524"
                strokeWidth="1.5"
              />

              {/* Category Bars */}
              {metrics.categoryComparison.map((item, idx) => {
                const barWidth = 76;
                const slotWidth = 136;
                const x = 82 + idx * slotWidth;
                const barHeight = Math.max(
                  4,
                  Math.round((item.amount / maxChartVal) * 150)
                );
                const y = 190 - barHeight;
                const fillColor =
                  item.kind === 'income'
                    ? '#10B981'
                    : item.kind === 'expense'
                      ? '#EF4444'
                      : '#0D9488';

                return (
                  <g key={item.code}>
                    <rect
                      x={x}
                      y={y}
                      width={barWidth}
                      height={barHeight}
                      rx="6"
                      fill={fillColor}
                    />
                    <text
                      x={x + barWidth / 2}
                      y={y - 8}
                      textAnchor="middle"
                      className="fill-[#141416] text-[11px] font-semibold"
                    >
                      {formatRupiah(item.amount)}
                    </text>
                    <text
                      x={x + barWidth / 2}
                      y="212"
                      textAnchor="middle"
                      className="fill-[#141416] text-[11px] font-medium"
                    >
                      {item.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Invoice & Ledger Quick Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-[#141416]">
                Posisi Tagihan &amp; Piutang
              </h3>
              <Receipt className="w-4 h-4 text-[#0D9488]" />
            </div>
            <p className="text-xs text-[#5C5F66] mt-0.5">
              Ringkasan faktur aktif yang belum lunas
            </p>

            <div className="mt-5 space-y-4">
              <div className="p-3.5 rounded-xl bg-[#F8FAF9] border border-slate-200/80">
                <span className="text-xs text-[#5C5F66]">
                  Piutang Usaha Belum Terbayar (AR)
                </span>
                <p className="mt-1 text-lg font-bold text-[#10B981] tabular-nums">
                  {formatRupiah(pendingReceivables)}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F8FAF9] border border-slate-200/80">
                <span className="text-xs text-[#5C5F66]">
                  Utang Vendor Belum Dibayar (AP)
                </span>
                <p className="mt-1 text-lg font-bold text-[#F59E0B] tabular-nums">
                  {formatRupiah(pendingPayables)}
                </p>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-[#5C5F66]">Faktur Jatuh Tempo</span>
                <span
                  className={`font-semibold tabular-nums ${
                    overdueCount > 0 ? 'text-[#EF4444]' : 'text-[#10B981]'
                  }`}
                >
                  {overdueCount} dokumen
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('invoice')}
            className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] transition-colors cursor-pointer"
          >
            Kelola Invoice &amp; Tagihan
          </button>
        </div>
      </div>

      {/* Recent Journals Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-[#141416]">
              Transaksi Jurnal Terbaru
            </h3>
            <p className="text-xs text-[#5C5F66]">
              5 pencatatan terakhir di Buku Besar double-entry
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('jurnal')}
            className="text-sm font-semibold text-[#0D9488] hover:text-[#0B2524] transition-colors cursor-pointer whitespace-nowrap"
          >
            Buka semua jurnal
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#F8FAF9] border-b border-slate-200 text-xs text-[#5C5F66]">
                <th className="text-left py-3 px-4 font-semibold">Tanggal</th>
                <th className="text-left py-3 px-4 font-semibold">Referensi</th>
                <th className="text-left py-3 px-4 font-semibold">Keterangan</th>
                <th className="text-left py-3 px-4 font-semibold">Akun Terlibat</th>
                <th className="text-right py-3 px-4 font-semibold">Nilai Transaksi</th>
              </tr>
            </thead>
            <tbody>
              {recentJournals.map((entry) => {
                const total = entry.lines.reduce((s, l) => s + l.debit, 0);
                const accountsLabel = entry.lines
                  .map((l) => `${l.accountCode} ${ACCOUNT_MAP[l.accountCode]?.name ?? ''}`)
                  .join(' / ');
                return (
                  <tr
                    key={entry.id}
                    className="border-b border-slate-100 last:border-b-0 hover:bg-[#E6F7F5]/35 transition-colors"
                  >
                    <td className="py-3 px-4 text-[#5C5F66] whitespace-nowrap tabular-nums">
                      {formatDateID(entry.date)}
                    </td>
                    <td className="py-3 px-4 font-medium text-[#0B2524] whitespace-nowrap">
                      {entry.reference}
                    </td>
                    <td className="py-3 px-4 text-[#141416] max-w-xs truncate">
                      {entry.description}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#5C5F66] max-w-xs truncate">
                      {accountsLabel}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-[#141416] tabular-nums whitespace-nowrap">
                      {formatRupiah(total)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

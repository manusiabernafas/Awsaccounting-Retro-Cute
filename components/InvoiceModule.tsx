'use client';

import React, { useState } from 'react';
import { Plus, Search, Trash2, X } from 'lucide-react';
import type { InvoiceItem, InvoiceKind, InvoiceStatus } from '@/lib/types';
import {
  formatDateID,
  formatRupiah,
  formatTodayISO,
} from '@/lib/accounting-data';

interface InvoiceModuleProps {
  invoices: InvoiceItem[];
  onAddInvoice: (item: Omit<InvoiceItem, 'id'>) => void;
  onUpdateStatus: (id: string, status: InvoiceStatus) => void;
  onDeleteInvoice: (id: string) => void;
}

const STATUS_STYLE_MAP: Record<InvoiceStatus, string> = {
  Lunas: 'text-[#10B981] border-[#10B981]/35 bg-[#10B981]/10',
  Menunggu: 'text-[#F59E0B] border-[#F59E0B]/40 bg-[#F59E0B]/10',
  'Jatuh Tempo': 'text-[#EF4444] border-[#EF4444]/35 bg-[#EF4444]/10',
};

export default function InvoiceModule({
  invoices,
  onAddInvoice,
  onUpdateStatus,
  onDeleteInvoice,
}: InvoiceModuleProps) {
  const [kindFilter, setKindFilter] = useState<'all' | InvoiceKind>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | InvoiceStatus>('all');
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form state
  const [kind, setKind] = useState<InvoiceKind>('piutang');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [partyName, setPartyName] = useState('');
  const [description, setDescription] = useState('');
  const [issueDate, setIssueDate] = useState(formatTodayISO());
  const [dueDate, setDueDate] = useState(formatTodayISO());
  const [amount, setAmount] = useState('');
  const [status, setStatus] = useState<InvoiceStatus>('Menunggu');

  const openCreateModal = () => {
    const seq = String(invoices.length + 1).padStart(3, '0');
    setKind('piutang');
    setInvoiceNumber(`INV/2026/12/${seq}`);
    setPartyName('');
    setDescription('');
    setIssueDate(formatTodayISO());
    setDueDate(formatTodayISO());
    setAmount('');
    setStatus('Menunggu');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = Math.max(0, Number(amount) || 0);
    if (!partyName.trim() || !invoiceNumber.trim() || numAmount <= 0) return;

    onAddInvoice({
      invoiceNumber: invoiceNumber.trim(),
      kind,
      partyName: partyName.trim(),
      description: description.trim() || '-',
      issueDate,
      dueDate,
      amount: numAmount,
      status,
    });
    setIsModalOpen(false);
  };

  const filtered = invoices.filter((inv) => {
    if (kindFilter !== 'all' && inv.kind !== kindFilter) return false;
    if (statusFilter !== 'all' && inv.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.partyName.toLowerCase().includes(q) ||
        inv.description.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const totalPiutang = invoices
    .filter((i) => i.kind === 'piutang')
    .reduce((s, i) => s + i.amount, 0);
  const totalUtang = invoices
    .filter((i) => i.kind === 'utang')
    .reduce((s, i) => s + i.amount, 0);
  const totalLunas = invoices
    .filter((i) => i.status === 'Lunas')
    .reduce((s, i) => s + i.amount, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#141416] tracking-tight">
            Invoice &amp; Tagihan (AR / AP)
          </h2>
          <p className="text-sm text-[#5C5F66] mt-0.5">
            Kelola faktur penjualan piutang pelanggan dan tagihan utang vendor dalam satu tempat.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Invoice / Tagihan</span>
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <span className="text-xs font-medium text-[#5C5F66]">
            Total Faktur Penjualan (Piutang)
          </span>
          <p className="mt-1.5 text-xl font-bold text-[#141416] tabular-nums">
            {formatRupiah(totalPiutang)}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <span className="text-xs font-medium text-[#5C5F66]">
            Total Tagihan Vendor (Utang)
          </span>
          <p className="mt-1.5 text-xl font-bold text-[#141416] tabular-nums">
            {formatRupiah(totalUtang)}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <span className="text-xs font-medium text-[#5C5F66]">
            Total Dokumen Berstatus Lunas
          </span>
          <p className="mt-1.5 text-xl font-bold text-[#10B981] tabular-nums">
            {formatRupiah(totalLunas)}
          </p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-[#F8FAF9] border border-slate-200 rounded-lg">
            {(
              [
                { id: 'all', label: 'Semua' },
                { id: 'piutang', label: 'Piutang (AR)' },
                { id: 'utang', label: 'Utang (AP)' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setKindFilter(opt.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  kindFilter === opt.id
                    ? 'bg-[#0D9488] text-white'
                    : 'text-[#5C5F66] hover:text-[#141416]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'all' | InvoiceStatus)
            }
            aria-label="Filter status tagihan"
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-[#141416] bg-white focus:outline-none focus:border-[#0D9488]"
          >
            <option value="all">Semua Status</option>
            <option value="Lunas">Lunas</option>
            <option value="Menunggu">Menunggu</option>
            <option value="Jatuh Tempo">Jatuh Tempo</option>
          </select>
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-[#5C5F66] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nomor faktur atau klien..."
            aria-label="Cari invoice"
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-[#0D9488]"
          />
        </div>
      </div>

      {/* Invoice Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-12 px-6 text-center">
            <p className="text-base font-semibold text-[#141416]">
              Belum ada invoice yang sesuai filter
            </p>
            <p className="text-sm text-[#5C5F66] mt-1">
              Buat faktur penjualan atau catat tagihan vendor baru.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#F8FAF9] border-b border-slate-200 text-xs text-[#5C5F66]">
                  <th className="text-left py-3 px-4 font-semibold">No. Dokumen</th>
                  <th className="text-left py-3 px-4 font-semibold">Jenis</th>
                  <th className="text-left py-3 px-4 font-semibold">Pelanggan / Vendor</th>
                  <th className="text-left py-3 px-4 font-semibold">Jatuh Tempo</th>
                  <th className="text-right py-3 px-4 font-semibold">Nominal</th>
                  <th className="text-left py-3 px-4 font-semibold">Status</th>
                  <th className="text-right py-3 px-4 font-semibold w-16">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((inv) => (
                  <tr
                    key={inv.id}
                    className="border-b border-slate-100 last:border-b-0 hover:bg-[#E6F7F5]/30 transition-colors"
                  >
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-semibold text-[#0B2524]">
                        {inv.invoiceNumber}
                      </div>
                      <div className="text-xs text-[#5C5F66] tabular-nums">
                        Terbit: {formatDateID(inv.issueDate)}
                      </div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-xs font-medium text-[#5C5F66]">
                      {inv.kind === 'piutang' ? 'Piutang (AR)' : 'Utang (AP)'}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-[#141416]">
                        {inv.partyName}
                      </div>
                      <div className="text-xs text-[#5C5F66] line-clamp-1">
                        {inv.description}
                      </div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap tabular-nums text-[#5C5F66]">
                      {formatDateID(inv.dueDate)}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-[#141416] tabular-nums whitespace-nowrap">
                      {formatRupiah(inv.amount)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <select
                        value={inv.status}
                        onChange={(e) =>
                          onUpdateStatus(inv.id, e.target.value as InvoiceStatus)
                        }
                        aria-label={`Ubah status ${inv.invoiceNumber}`}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-semibold cursor-pointer focus:outline-none ${
                          STATUS_STYLE_MAP[inv.status]
                        }`}
                      >
                        <option value="Lunas" className="text-[#141416] bg-white">
                          Lunas
                        </option>
                        <option value="Menunggu" className="text-[#141416] bg-white">
                          Menunggu
                        </option>
                        <option value="Jatuh Tempo" className="text-[#141416] bg-white">
                          Jatuh Tempo
                        </option>
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteInvoice(inv.id)}
                        aria-label={`Hapus ${inv.invoiceNumber}`}
                        className="p-1.5 text-[#5C5F66] hover:text-[#EF4444] rounded-md hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Invoice Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0B2524]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="invoice-modal-title"
        >
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3
                id="invoice-modal-title"
                className="text-lg font-bold text-[#0B2524]"
              >
                Buat Invoice / Tagihan Baru
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Tutup modal"
                className="p-1.5 rounded-lg text-[#5C5F66] hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#5C5F66] mb-1">
                    Jenis Dokumen
                  </label>
                  <select
                    value={kind}
                    onChange={(e) => {
                      const nextKind = e.target.value as InvoiceKind;
                      setKind(nextKind);
                      const seq = String(invoices.length + 1).padStart(3, '0');
                      setInvoiceNumber(
                        nextKind === 'piutang'
                          ? `INV/2026/12/${seq}`
                          : `BILL/2026/12/${seq}`
                      );
                    }}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-none focus:border-[#0D9488]"
                  >
                    <option value="piutang">Faktur Penjualan (Piutang)</option>
                    <option value="utang">Tagihan Vendor (Utang)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5C5F66] mb-1">
                    Nomor Dokumen
                  </label>
                  <input
                    type="text"
                    required
                    value={invoiceNumber}
                    onChange={(e) => setInvoiceNumber(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-[#0D9488]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5C5F66] mb-1">
                  {kind === 'piutang' ? 'Nama Pelanggan / Klien' : 'Nama Vendor / Supplier'}
                </label>
                <input
                  type="text"
                  required
                  value={partyName}
                  onChange={(e) => setPartyName(e.target.value)}
                  placeholder="PT Maju Bersama Indonesia"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-[#0D9488]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5C5F66] mb-1">
                  Deskripsi Barang / Jasa
                </label>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Jasa konsultasi keuangan periode Desember"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-[#0D9488]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#5C5F66] mb-1">
                    Tanggal Terbit
                  </label>
                  <input
                    type="date"
                    required
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-[#0D9488]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5C5F66] mb-1">
                    Tanggal Jatuh Tempo
                  </label>
                  <input
                    type="date"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-[#0D9488]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#5C5F66] mb-1">
                    Nominal (Rp)
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="5000000"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#0D9488]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5C5F66] mb-1">
                    Status Awal
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as InvoiceStatus)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-none focus:border-[#0D9488]"
                  >
                    <option value="Menunggu">Menunggu</option>
                    <option value="Lunas">Lunas</option>
                    <option value="Jatuh Tempo">Jatuh Tempo</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-[#5C5F66] hover:bg-slate-100 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] cursor-pointer"
                >
                  Simpan Dokumen
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

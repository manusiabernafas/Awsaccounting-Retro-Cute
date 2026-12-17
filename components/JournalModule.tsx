'use client';

import React, { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { AccountType, JournalEntry, JournalLine } from '@/lib/types';
import {
  ACCOUNT_MAP,
  CHART_OF_ACCOUNTS,
  computeTrialBalance,
  formatDateID,
  formatRupiah,
  formatTodayISO,
} from '@/lib/accounting-data';

interface JournalModuleProps {
  journals: JournalEntry[];
  onAddJournal: (entry: Omit<JournalEntry, 'id' | 'createdAt'>) => void;
  onUpdateJournal: (entry: JournalEntry) => void;
  onDeleteJournal: (id: string) => void;
  isCreateModalOpen: boolean;
  onOpenCreateModal: () => void;
  onCloseCreateModal: () => void;
}

function createEmptyLines(): JournalLine[] {
  return [
    { id: `ln-${Date.now()}-1`, accountCode: '501', debit: 0, credit: 0 },
    { id: `ln-${Date.now()}-2`, accountCode: '101', debit: 0, credit: 0 },
  ];
}

interface JournalFormModalProps {
  editingEntry: JournalEntry | null;
  defaultRef: string;
  onClose: () => void;
  onSubmit: (payload: {
    date: string;
    reference: string;
    description: string;
    lines: JournalLine[];
  }) => void;
}

function JournalFormModal({
  editingEntry,
  defaultRef,
  onClose,
  onSubmit,
}: JournalFormModalProps) {
  const [date, setDate] = useState(editingEntry?.date ?? formatTodayISO());
  const [reference, setReference] = useState(
    editingEntry?.reference ?? defaultRef
  );
  const [description, setDescription] = useState(
    editingEntry?.description ?? ''
  );
  const [lines, setLines] = useState<JournalLine[]>(() =>
    editingEntry ? editingEntry.lines.map((l) => ({ ...l })) : createEmptyLines()
  );

  const handleLineChange = (
    lineId: string,
    field: 'accountCode' | 'debit' | 'credit',
    val: string
  ) => {
    setLines((prev) =>
      prev.map((l) => {
        if (l.id !== lineId) return l;
        if (field === 'accountCode') return { ...l, accountCode: val };
        const numeric = Math.max(0, Number(val) || 0);
        return {
          ...l,
          [field]: numeric,
          ...(field === 'debit' && numeric > 0 ? { credit: 0 } : {}),
          ...(field === 'credit' && numeric > 0 ? { debit: 0 } : {}),
        };
      })
    );
  };

  const addLineRow = () => {
    setLines((prev) => [
      ...prev,
      {
        id: `ln-${Date.now()}-${prev.length + 1}`,
        accountCode: '101',
        debit: 0,
        credit: 0,
      },
    ]);
  };

  const removeLineRow = (lineId: string) => {
    if (lines.length <= 2) return;
    setLines((prev) => prev.filter((l) => l.id !== lineId));
  };

  const totalDebit = lines.reduce((sum, l) => sum + (Number(l.debit) || 0), 0);
  const totalCredit = lines.reduce((sum, l) => sum + (Number(l.credit) || 0), 0);
  const diff = Math.abs(totalDebit - totalCredit);
  const isBalanced = totalDebit > 0 && totalDebit === totalCredit;
  const canSubmit =
    isBalanced && description.trim().length > 0 && reference.trim().length > 0;

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    const cleanLines = lines.filter((l) => l.debit > 0 || l.credit > 0);
    onSubmit({
      date,
      reference: reference.trim(),
      description: description.trim(),
      lines: cleanLines,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0B2524]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="journal-modal-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 id="journal-modal-title" className="text-lg font-bold text-[#0B2524]">
            {editingEntry ? 'Edit Entri Jurnal Umum' : 'Tambah Jurnal Umum Baru'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form jurnal"
            className="p-1.5 rounded-lg text-[#5C5F66] hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#5C5F66] mb-1">
                Tanggal Transaksi
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-[#0D9488]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5C5F66] mb-1">
                Nomor Referensi
              </label>
              <input
                type="text"
                required
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="JU-2026-007"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-[#0D9488]"
              />
            </div>
            <div className="sm:col-span-1">
              <label className="block text-xs font-semibold text-[#5C5F66] mb-1">
                Status Keseimbangan
              </label>
              <div
                className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 border ${
                  isBalanced
                    ? 'bg-[#E6F7F5] border-[#0D9488]/30 text-[#0D9488]'
                    : 'bg-amber-50 border-amber-200 text-amber-800'
                }`}
              >
                {isBalanced ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Seimbang</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span className="tabular-nums">
                      {totalDebit === 0 && totalCredit === 0
                        ? 'Isi nominal'
                        : `Selisih ${formatRupiah(diff)}`}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5C5F66] mb-1">
              Deskripsi Transaksi
            </label>
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Misal: Pembayaran sewa ruang kantor bulan Januari"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-[#0D9488]"
            />
          </div>

          {/* Lines Table */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[#5C5F66]">
                Baris Akun Debit &amp; Kredit
              </span>
              <button
                type="button"
                onClick={addLineRow}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D9488] hover:text-[#0B2524] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Baris</span>
              </button>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[#F8FAF9] border-b border-slate-200 text-xs text-[#5C5F66]">
                    <th className="text-left py-2 px-3 font-semibold">Akun</th>
                    <th className="text-right py-2 px-3 font-semibold w-36">
                      Debit (Rp)
                    </th>
                    <th className="text-right py-2 px-3 font-semibold w-36">
                      Kredit (Rp)
                    </th>
                    <th className="w-10" />
                  </tr>
                </thead>
                <tbody>
                  {lines.map((line) => (
                    <tr
                      key={line.id}
                      className="border-b border-slate-100 last:border-b-0"
                    >
                      <td className="p-2">
                        <select
                          value={line.accountCode}
                          onChange={(e) =>
                            handleLineChange(
                              line.id,
                              'accountCode',
                              e.target.value
                            )
                          }
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm bg-white focus:outline-none focus:border-[#0D9488]"
                        >
                          {CHART_OF_ACCOUNTS.map((acc) => (
                            <option key={acc.code} value={acc.code}>
                              {acc.code} - {acc.name} ({acc.type})
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          min={0}
                          value={line.debit || ''}
                          placeholder="0"
                          onChange={(e) =>
                            handleLineChange(line.id, 'debit', e.target.value)
                          }
                          className="w-full text-right tabular-nums rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm focus:outline-none focus:border-[#0D9488]"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          min={0}
                          value={line.credit || ''}
                          placeholder="0"
                          onChange={(e) =>
                            handleLineChange(line.id, 'credit', e.target.value)
                          }
                          className="w-full text-right tabular-nums rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm focus:outline-none focus:border-[#0D9488]"
                        />
                      </td>
                      <td className="p-2 text-center">
                        <button
                          type="button"
                          disabled={lines.length <= 2}
                          onClick={() => removeLineRow(line.id)}
                          aria-label="Hapus baris"
                          className="p-1 text-[#5C5F66] hover:text-[#EF4444] disabled:opacity-30 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-[#F8FAF9] border-t border-slate-200 font-bold text-xs">
                    <td className="py-2.5 px-3 text-[#141416]">TOTAL</td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-[#141416]">
                      {formatRupiah(totalDebit)}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-[#141416]">
                      {formatRupiah(totalCredit)}
                    </td>
                    <td />
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-medium text-[#5C5F66] hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className="px-5 py-2 rounded-lg text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              {editingEntry ? 'Simpan Perubahan' : 'Simpan Jurnal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function JournalModule({
  journals,
  onAddJournal,
  onUpdateJournal,
  onDeleteJournal,
  isCreateModalOpen,
  onOpenCreateModal,
  onCloseCreateModal,
}: JournalModuleProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'Semua' | AccountType>('Semua');
  const [showCOA, setShowCOA] = useState(false);
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const isModalVisible = isCreateModalOpen || editingEntry !== null;

  const handleCloseModal = () => {
    setEditingEntry(null);
    onCloseCreateModal();
  };

  const handleModalSubmit = (payload: {
    date: string;
    reference: string;
    description: string;
    lines: JournalLine[];
  }) => {
    if (editingEntry) {
      onUpdateJournal({
        ...editingEntry,
        ...payload,
      });
    } else {
      onAddJournal({
        ...payload,
        source: 'manual',
      });
    }
    handleCloseModal();
  };

  const filteredJournals = [...journals]
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((entry) => {
      const matchesSearch =
        !search.trim() ||
        entry.description.toLowerCase().includes(search.toLowerCase()) ||
        entry.reference.toLowerCase().includes(search.toLowerCase()) ||
        entry.lines.some((l) => {
          const acc = ACCOUNT_MAP[l.accountCode];
          return (
            l.accountCode.includes(search) ||
            acc?.name.toLowerCase().includes(search.toLowerCase())
          );
        });

      const matchesType =
        typeFilter === 'Semua' ||
        entry.lines.some(
          (l) => ACCOUNT_MAP[l.accountCode]?.type === typeFilter
        );

      return matchesSearch && matchesType;
    });

  const trialRows = computeTrialBalance(journals);

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#141416] tracking-tight">
            Jurnal Umum &amp; Bagan Akun (COA)
          </h2>
          <p className="text-sm text-[#5C5F66] mt-0.5">
            Pencatatan akuntansi berpasangan (double-entry) dengan validasi keseimbangan Debit &amp; Kredit.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowCOA((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-[#0B2524] bg-white border border-slate-200 hover:bg-[#E6F7F5] transition-colors cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4 text-[#0D9488]" />
            <span>{showCOA ? 'Tutup Bagan Akun' : 'Lihat Bagan Akun (COA)'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingEntry(null);
              onOpenCreateModal();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Jurnal</span>
          </button>
        </div>
      </div>

      {/* Collapsible Chart of Accounts (COA) Table */}
      {showCOA && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-3.5 bg-[#E6F7F5] border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0B2524]">
              Daftar Bagan Akun Standar (Chart of Accounts)
            </h3>
            <span className="text-xs text-[#5C5F66]">
              {CHART_OF_ACCOUNTS.length} akun aktif
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-[#5C5F66] bg-[#F8FAF9]">
                  <th className="text-left py-2.5 px-4 font-semibold">Kode</th>
                  <th className="text-left py-2.5 px-4 font-semibold">Nama Akun</th>
                  <th className="text-left py-2.5 px-4 font-semibold">Kelompok</th>
                  <th className="text-left py-2.5 px-4 font-semibold">Saldo Normal</th>
                  <th className="text-right py-2.5 px-4 font-semibold">Saldo Saat Ini</th>
                </tr>
              </thead>
              <tbody>
                {trialRows.map((row) => {
                  const netBalance =
                    row.account.normalBalance === 'debit'
                      ? row.totalDebit - row.totalCredit
                      : row.totalCredit - row.totalDebit;
                  return (
                    <tr
                      key={row.account.code}
                      className="border-b border-slate-100 last:border-b-0"
                    >
                      <td className="py-2.5 px-4 font-semibold text-[#0D9488] tabular-nums">
                        {row.account.code}
                      </td>
                      <td className="py-2.5 px-4 font-medium text-[#141416]">
                        {row.account.name}
                      </td>
                      <td className="py-2.5 px-4 text-[#5C5F66]">{row.account.type}</td>
                      <td className="py-2.5 px-4 text-[#5C5F66] capitalize">
                        {row.account.normalBalance}
                      </td>
                      <td className="py-2.5 px-4 text-right font-semibold text-[#141416] tabular-nums">
                        {formatRupiah(netBalance)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Search & Account Type Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#5C5F66] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari keterangan, referensi, atau nama akun..."
            aria-label="Cari jurnal"
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-[#0D9488]"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F8FAF9] border border-slate-200 rounded-lg overflow-x-auto">
          {(['Semua', 'Aset', 'Kewajiban', 'Ekuitas', 'Pendapatan', 'Beban'] as const).map(
            (type) => (
              <button
                key={type}
                type="button"
                onClick={() => setTypeFilter(type)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  typeFilter === type
                    ? 'bg-[#0D9488] text-white'
                    : 'text-[#5C5F66] hover:text-[#141416]'
                }`}
              >
                {type}
              </button>
            )
          )}
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {filteredJournals.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <p className="text-base font-semibold text-[#141416]">
              Tidak ada entri jurnal yang cocok
            </p>
            <p className="text-sm text-[#5C5F66] mt-1">
              Ubah kata kunci pencarian atau tambahkan transaksi jurnal baru.
            </p>
            <button
              type="button"
              onClick={() => {
                setEditingEntry(null);
                onOpenCreateModal();
              }}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Catat Jurnal Pertama</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#F8FAF9] border-b border-slate-200 text-xs text-[#5C5F66]">
                  <th className="text-left py-3 px-4 font-semibold">Tanggal &amp; Ref</th>
                  <th className="text-left py-3 px-4 font-semibold">Keterangan</th>
                  <th className="text-left py-3 px-4 font-semibold">Akun</th>
                  <th className="text-right py-3 px-4 font-semibold">Debit</th>
                  <th className="text-right py-3 px-4 font-semibold">Kredit</th>
                  <th className="text-right py-3 px-4 font-semibold w-28">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredJournals.map((entry) =>
                  entry.lines.map((line, lineIdx) => {
                    const acc = ACCOUNT_MAP[line.accountCode];
                    const isFirst = lineIdx === 0;
                    const isLast = lineIdx === entry.lines.length - 1;
                    return (
                      <tr
                        key={line.id}
                        className={`hover:bg-[#E6F7F5]/30 transition-colors ${
                          isLast ? 'border-b border-slate-200' : 'border-b border-slate-100/70'
                        }`}
                      >
                        <td className="py-2.5 px-4 align-top whitespace-nowrap">
                          {isFirst && (
                            <div>
                              <div className="font-semibold text-[#141416] tabular-nums">
                                {formatDateID(entry.date)}
                              </div>
                              <div className="text-xs text-[#0D9488] font-medium">
                                {entry.reference}
                              </div>
                            </div>
                          )}
                        </td>
                        <td className="py-2.5 px-4 align-top text-[#141416] max-w-xs">
                          {isFirst ? entry.description : ''}
                        </td>
                        <td
                          className={`py-2.5 px-4 ${
                            line.credit > 0 ? 'pl-8 text-[#5C5F66]' : 'font-medium text-[#141416]'
                          }`}
                        >
                          <span className="tabular-nums text-[#0D9488] font-semibold mr-1.5">
                            {line.accountCode}
                          </span>
                          {acc?.name ?? line.accountCode}
                        </td>
                        <td className="py-2.5 px-4 text-right tabular-nums text-[#141416] font-medium whitespace-nowrap">
                          {line.debit > 0 ? formatRupiah(line.debit) : '-'}
                        </td>
                        <td className="py-2.5 px-4 text-right tabular-nums text-[#141416] font-medium whitespace-nowrap">
                          {line.credit > 0 ? formatRupiah(line.credit) : '-'}
                        </td>
                        <td className="py-2.5 px-4 text-right align-top whitespace-nowrap">
                          {isFirst && (
                            <div className="inline-flex items-center justify-end gap-1">
                              {confirmDeleteId === entry.id ? (
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onDeleteJournal(entry.id);
                                      setConfirmDeleteId(null);
                                    }}
                                    className="px-2 py-1 text-xs font-semibold text-white bg-[#EF4444] rounded-md hover:bg-red-700 cursor-pointer"
                                  >
                                    Hapus
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="px-2 py-1 text-xs font-medium text-[#5C5F66] bg-slate-100 rounded-md hover:bg-slate-200 cursor-pointer"
                                  >
                                    Batal
                                  </button>
                                </div>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onCloseCreateModal();
                                      setEditingEntry(entry);
                                    }}
                                    aria-label={`Edit ${entry.reference}`}
                                    className="p-1.5 text-[#5C5F66] hover:text-[#0D9488] rounded-md hover:bg-[#E6F7F5] transition-colors cursor-pointer"
                                  >
                                    <Pencil className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(entry.id)}
                                    aria-label={`Hapus ${entry.reference}`}
                                    className="p-1.5 text-[#5C5F66] hover:text-[#EF4444] rounded-md hover:bg-red-50 transition-colors cursor-pointer"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Journal Modal */}
      {isModalVisible && (
        <JournalFormModal
          key={editingEntry ? editingEntry.id : `new-${journals.length}`}
          editingEntry={editingEntry}
          defaultRef={`JU-2026-${String(journals.length + 1).padStart(3, '0')}`}
          onClose={handleCloseModal}
          onSubmit={handleModalSubmit}
        />
      )}
    </div>
  );
}

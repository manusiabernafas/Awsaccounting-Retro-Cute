'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  FileSpreadsheet,
  Loader2,
  Send,
  Sparkles,
  Stamp,
  Trash2,
} from 'lucide-react';
import type { AIDraftJournal, NavTab } from '@/lib/types';
import {
  CHART_OF_ACCOUNTS,
  formatRupiah,
  parseTransactionLocally,
} from '@/lib/accounting-data';
import {
  PixelHeroMascot,
  PixelIslandLeft,
  PixelIslandRight,
  SteppedPixelDivider,
} from './PixelArtAssets';

interface HeroSectionProps {
  onSaveDraftJournal: (draft: AIDraftJournal) => void;
  onNavigateModule: (tab: NavTab) => void;
}

const EXAMPLE_PROMPTS = [
  'Bayar listrik kantor 1.500.000',
  'Terima pembayaran klien 12.500.000',
  'Bayar gaji karyawan 8.500.000',
];

export default function HeroSection({
  onSaveDraftJournal,
  onNavigateModule,
}: HeroSectionProps) {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [draft, setDraft] = useState<AIDraftJournal | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [savedFeedback, setSavedFeedback] = useState(false);

  const handleAnalyze = async (inputText?: string) => {
    const query = (inputText ?? prompt).trim();
    if (!query || isLoading) return;

    if (inputText) setPrompt(inputText);
    setIsLoading(true);
    setNotice(null);
    setSavedFeedback(false);

    try {
      const res = await fetch('/api/parse-transaction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: query }),
      });

      if (res.ok) {
        const data = (await res.json()) as { draft?: AIDraftJournal };
        if (data.draft && Array.isArray(data.draft.lines) && data.draft.lines.length >= 2) {
          setDraft(data.draft);
          setIsLoading(false);
          return;
        }
      }

      // If API key is not configured or upstream unavailable, provide clear notice + deterministic Indonesian parser fallback
      const errBody = (await res.json().catch(() => ({}))) as { error?: string };
      const localDraft = parseTransactionLocally(query);
      setDraft(localDraft);
      setNotice(
        errBody.error
          ? `Mode parser akuntansi lokal aktif (${errBody.error}). Periksa draf sebelum menyimpan.`
          : 'Menggunakan parser akuntansi lokal. Periksa draf sebelum menyimpan.'
      );
    } catch {
      const localDraft = parseTransactionLocally(query);
      setDraft(localDraft);
      setNotice('Koneksi AI tidak tersedia, menggunakan parser akuntansi lokal.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void handleAnalyze();
  };

  const handleDraftLineChange = (
    idx: number,
    field: 'accountCode' | 'debit' | 'credit',
    value: string
  ) => {
    if (!draft) return;
    const updatedLines = draft.lines.map((line, i) => {
      if (i !== idx) return line;
      if (field === 'accountCode') {
        return { ...line, accountCode: value };
      }
      const numeric = Math.max(0, Number(value) || 0);
      return { ...line, [field]: numeric };
    });
    setDraft({ ...draft, lines: updatedLines });
  };

  const totalDraftDebit = draft
    ? draft.lines.reduce((sum, l) => sum + (Number(l.debit) || 0), 0)
    : 0;
  const totalDraftCredit = draft
    ? draft.lines.reduce((sum, l) => sum + (Number(l.credit) || 0), 0)
    : 0;
  const isDraftBalanced =
    Boolean(draft) && totalDraftDebit > 0 && totalDraftDebit === totalDraftCredit;

  const handleCommitDraft = () => {
    if (!draft || !isDraftBalanced) return;
    onSaveDraftJournal(draft);
    setSavedFeedback(true);
    setPrompt('');
    setTimeout(() => {
      setDraft(null);
      setSavedFeedback(false);
      setNotice(null);
    }, 1500);
  };

  return (
    <section className="no-print">
      {/* Upper Micro-Grid Hero Canvas */}
      <div className="bg-hero-grid pt-10 pb-8 sm:pt-14 sm:pb-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          {/* 2-Line Centered Pixel Headline */}
          <h1 className="font-pixel text-4xl sm:text-5xl lg:text-6xl font-bold text-[#141416] leading-[1.08] tracking-tight text-balance mx-auto max-w-2xl">
            Akuntansi rapi.
            <br />
            Bisnis melesat.
          </h1>

          <p className="mt-4 text-base sm:text-lg text-[#5C5F66] max-w-xl mx-auto leading-relaxed">
            Catat jurnal otomatis dari kalimat sehari-hari, pantau invoice piutang &amp; utang, dan cetak laporan Excel serta PDF ber-kop perusahaan resmi.
          </p>

          {/* Mascot flanked by Pixel Islands */}
          <div className="mt-7 flex items-end justify-center gap-6 sm:gap-12">
            <div className="hidden sm:block">
              <PixelIslandLeft />
            </div>
            <PixelHeroMascot />
            <div className="hidden sm:block">
              <PixelIslandRight />
            </div>
          </div>

          {/* Interactive AI Accounting Prompt Bar */}
          <div className="mt-6 max-w-[560px] mx-auto">
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 bg-white rounded-2xl border-[1.5px] border-[#0D9488] p-2 shadow-[0_8px_24px_rgba(13,148,136,0.14)] focus-within:ring-2 focus-within:ring-[#5EEAD4]"
            >
              <div className="pl-2.5 text-[#0D9488] shrink-0" aria-hidden="true">
                <Sparkles className="w-5 h-5" />
              </div>
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ketik transaksi, misal: Bayar listrik kantor 1.500.000..."
                aria-label="Ketik transaksi akuntansi"
                className="w-full bg-transparent text-sm sm:text-base text-[#141416] placeholder:text-[#5C5F66]/70 focus:outline-none py-2 px-1"
              />
              <button
                type="submit"
                disabled={isLoading || !prompt.trim()}
                aria-label="Buat draf jurnal"
                className="w-10 h-10 flex items-center justify-center rounded-lg bg-[#0D9488] hover:bg-[#0F766E] disabled:opacity-50 text-white transition-colors shrink-0 cursor-pointer"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </form>

            {/* Unboxed Clean Example Suggestions */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-[#5C5F66]">
              <span>Contoh:</span>
              {EXAMPLE_PROMPTS.map((ex, index) => (
                <React.Fragment key={ex}>
                  {index > 0 && <span aria-hidden="true">·</span>}
                  <button
                    type="button"
                    onClick={() => void handleAnalyze(ex)}
                    className="underline decoration-[#0D9488]/40 underline-offset-4 hover:text-[#0D9488] hover:decoration-[#0D9488] transition-colors cursor-pointer"
                  >
                    {ex}
                  </button>
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Generated Draft Journal Preview Card */}
          {draft && (
            <div className="mt-6 max-w-2xl mx-auto text-left bg-white rounded-2xl border border-[#0D9488]/30 p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <h2 className="text-sm font-semibold text-[#0B2524]">
                    Draf Jurnal Otomatis {draft.mode === 'ai' ? '(Asisten AI)' : '(Parser Lokal)'}
                  </h2>
                  <p className="text-xs text-[#5C5F66] mt-0.5">{draft.reasoning}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDraft(null);
                    setNotice(null);
                  }}
                  aria-label="Hapus draf"
                  className="p-1.5 text-[#5C5F66] hover:text-[#EF4444] rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {notice && (
                <p className="mt-3 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                  {notice}
                </p>
              )}

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#5C5F66] mb-1">
                    Tanggal
                  </label>
                  <input
                    type="date"
                    value={draft.date}
                    onChange={(e) => setDraft({ ...draft, date: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-[#141416] focus:outline-none focus:border-[#0D9488]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#5C5F66] mb-1">
                    Deskripsi Transaksi
                  </label>
                  <input
                    type="text"
                    value={draft.description}
                    onChange={(e) =>
                      setDraft({ ...draft, description: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-[#141416] focus:outline-none focus:border-[#0D9488]"
                  />
                </div>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-[#5C5F66]">
                      <th className="text-left py-2 font-medium">Akun (COA)</th>
                      <th className="text-right py-2 font-medium w-36">Debit (Rp)</th>
                      <th className="text-right py-2 font-medium w-36">Kredit (Rp)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {draft.lines.map((line, idx) => (
                      <tr key={idx} className="border-b border-slate-100">
                        <td className="py-2 pr-2">
                          <select
                            value={line.accountCode}
                            onChange={(e) =>
                              handleDraftLineChange(idx, 'accountCode', e.target.value)
                            }
                            className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm bg-white text-[#141416] focus:outline-none focus:border-[#0D9488]"
                          >
                            {CHART_OF_ACCOUNTS.map((acc) => (
                              <option key={acc.code} value={acc.code}>
                                {acc.code} - {acc.name}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-2 pl-2">
                          <input
                            type="number"
                            min={0}
                            value={line.debit}
                            onChange={(e) =>
                              handleDraftLineChange(idx, 'debit', e.target.value)
                            }
                            className="w-full text-right tabular-nums rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm focus:outline-none focus:border-[#0D9488]"
                          />
                        </td>
                        <td className="py-2 pl-2">
                          <input
                            type="number"
                            min={0}
                            value={line.credit}
                            onChange={(e) =>
                              handleDraftLineChange(idx, 'credit', e.target.value)
                            }
                            className="w-full text-right tabular-nums rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm focus:outline-none focus:border-[#0D9488]"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="text-xs text-[#5C5F66] tabular-nums">
                  Total Debit:{' '}
                  <strong className="text-[#141416]">
                    {formatRupiah(totalDraftDebit)}
                  </strong>{' '}
                  · Total Kredit:{' '}
                  <strong className="text-[#141416]">
                    {formatRupiah(totalDraftCredit)}
                  </strong>{' '}
                  {!isDraftBalanced && (
                    <span className="text-[#EF4444] font-medium ml-1">
                      (Belum seimbang)
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!isDraftBalanced || savedFeedback}
                  onClick={handleCommitDraft}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {savedFeedback ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Tersimpan ke Buku Besar</span>
                    </>
                  ) : (
                    <span>Simpan ke Buku Besar</span>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Stepped Pixel Divider transitioning to #0D9488 */}
      <SteppedPixelDivider />

      {/* Emerald Teal Section with 3-Column Feature Cards */}
      <div className="bg-[#0D9488] pb-12 pt-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Card 1: Jurnal Double-Entry */}
          <div className="bg-[#E6F7F5] rounded-2xl p-5 flex items-start gap-4 border border-[#0B2524]/10">
            <div className="w-10 h-10 shrink-0 rounded-lg bg-[#0D9488] border-2 border-[#0B2524] flex items-center justify-center text-[#5EEAD4] shadow-[2px_2px_0_#0B2524]">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[#0B2524]">
                Jurnal Double-Entry
              </h2>
              <p className="mt-1 text-sm text-[#5C5F66] line-clamp-2 leading-snug">
                Catat transaksi berpasangan dengan validasi otomatis Debit sama dengan Kredit.
              </p>
              <button
                type="button"
                onClick={() => onNavigateModule('jurnal')}
                className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[#0D9488] hover:text-[#0B2524] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Buka modul</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Card 2: Invoice & Arus Kas */}
          <div className="bg-[#E6F7F5] rounded-2xl p-5 flex items-start gap-4 border border-[#0B2524]/10">
            <div className="w-10 h-10 shrink-0 rounded-lg bg-[#0D9488] border-2 border-[#0B2524] flex items-center justify-center text-[#5EEAD4] shadow-[2px_2px_0_#0B2524]">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[#0B2524]">
                Invoice &amp; Tagihan
              </h2>
              <p className="mt-1 text-sm text-[#5C5F66] line-clamp-2 leading-snug">
                Kelola piutang pelanggan serta tagihan vendor lengkap dengan status pelunasan.
              </p>
              <button
                type="button"
                onClick={() => onNavigateModule('invoice')}
                className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[#0D9488] hover:text-[#0B2524] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Buka modul</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Card 3: Export Laporan & Kop */}
          <div className="bg-[#E6F7F5] rounded-2xl p-5 flex items-start gap-4 border border-[#0B2524]/10">
            <div className="w-10 h-10 shrink-0 rounded-lg bg-[#0D9488] border-2 border-[#0B2524] flex items-center justify-center text-[#5EEAD4] shadow-[2px_2px_0_#0B2524]">
              <Stamp className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[#0B2524]">
                Kop &amp; Export PDF/XLSX
              </h2>
              <p className="mt-1 text-sm text-[#5C5F66] line-clamp-2 leading-snug">
                Atur kop surat perusahaan dan unduh laporan Laba Rugi ke Excel atau PDF resmi.
              </p>
              <button
                type="button"
                onClick={() => onNavigateModule('laporan')}
                className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[#0D9488] hover:text-[#0B2524] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Buka modul</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

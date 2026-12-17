'use client';

import React, { useRef, useState } from 'react';
import {
  FileDown,
  ImagePlus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type { KopLaporan } from '@/lib/types';
import { INITIAL_KOP_LAPORAN } from '@/lib/accounting-data';
import { exportToPdf } from '@/lib/export-utils';
import type { JournalEntry } from '@/lib/types';
import KopPreview from './KopPreview';

interface KopSettingsModuleProps {
  kop: KopLaporan;
  journals: JournalEntry[];
  onChangeKop: (updated: KopLaporan) => void;
}

export default function KopSettingsModule({
  kop,
  journals,
  onChangeKop,
}: KopSettingsModuleProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFieldChange = <K extends keyof KopLaporan>(
    key: K,
    value: KopLaporan[K]
  ) => {
    onChangeKop({ ...kop, [key]: value });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    if (!file.type.startsWith('image/')) {
      setUploadError('Mohon pilih file gambar (PNG, JPG, atau WEBP).');
      return;
    }

    if (file.size > 1.5 * 1024 * 1024) {
      setUploadError('Ukuran logo maksimal 1,5 MB agar penyimpanan browser tetap ringan.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        handleFieldChange('logoBase64', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleResetKop = () => {
    onChangeKop(INITIAL_KOP_LAPORAN);
    setUploadError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#141416] tracking-tight">
            Pengaturan Custom Kop Laporan
          </h2>
          <p className="text-sm text-[#5C5F66] mt-0.5">
            Sesuaikan identitas perusahaan, logo, dan blok tanda tangan untuk pratinjau cetak, PDF, dan Excel.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleResetKop}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium text-[#5C5F66] bg-white border border-slate-200 hover:text-[#141416] transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Default</span>
          </button>

          <button
            type="button"
            onClick={() =>
              exportToPdf({ journals, kopLaporan: kop, section: 'laba-rugi' })
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] transition-colors cursor-pointer whitespace-nowrap"
          >
            <FileDown className="w-4 h-4" />
            <span>Unduh Contoh PDF</span>
          </button>
        </div>
      </div>

      {/* 2-Column Layout: Form + Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Configuration Form */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          <div>
            <h3 className="text-base font-bold text-[#0B2524]">
              Identitas &amp; Logo Perusahaan
            </h3>
            <p className="text-xs text-[#5C5F66] mt-0.5">
              Perubahan langsung tersimpan otomatis ke browser Anda.
            </p>
          </div>

          {/* Logo Upload & Position */}
          <div className="p-4 rounded-xl bg-[#F8FAF9] border border-slate-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="block text-xs font-semibold text-[#141416]">
                  Logo Perusahaan (Opsional)
                </span>
                <span className="text-xs text-[#5C5F66]">
                  Format PNG/JPG, disarankan persegi (rasio 1:1)
                </span>
              </div>

              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                  id="kop-logo-upload"
                />
                <label
                  htmlFor="kop-logo-upload"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] transition-colors cursor-pointer"
                >
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>{kop.logoBase64 ? 'Ganti Logo' : 'Unggah Logo'}</span>
                </label>

                {kop.logoBase64 && (
                  <button
                    type="button"
                    onClick={() => {
                      handleFieldChange('logoBase64', null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#EF4444] bg-white border border-red-200 hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </button>
                )}
              </div>
            </div>

            {uploadError && (
              <p className="text-xs text-[#EF4444] font-medium">{uploadError}</p>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-slate-200/80">
              <span className="text-xs font-medium text-[#5C5F66]">
                Posisi Tata Letak Kop
              </span>
              <div className="flex items-center gap-1 p-0.5 bg-white border border-slate-200 rounded-lg">
                <button
                  type="button"
                  onClick={() => handleFieldChange('logoPosition', 'left')}
                  className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                    kop.logoPosition === 'left'
                      ? 'bg-[#0D9488] text-white'
                      : 'text-[#5C5F66] hover:text-[#141416]'
                  }`}
                >
                  Rata Kiri
                </button>
                <button
                  type="button"
                  onClick={() => handleFieldChange('logoPosition', 'center')}
                  className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                    kop.logoPosition === 'center'
                      ? 'bg-[#0D9488] text-white'
                      : 'text-[#5C5F66] hover:text-[#141416]'
                  }`}
                >
                  Rata Tengah
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#5C5F66] mb-1">
                Nama Perusahaan / Instansi
              </label>
              <input
                type="text"
                value={kop.companyName}
                onChange={(e) => handleFieldChange('companyName', e.target.value)}
                placeholder="PT Nusantara Digital Solusi"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-[#0D9488]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5C5F66] mb-1">
                Subjudul / Bidang Usaha
              </label>
              <input
                type="text"
                value={kop.businessField}
                onChange={(e) =>
                  handleFieldChange('businessField', e.target.value)
                }
                placeholder="Konsultan Keuangan & Teknologi Informasi"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-[#0D9488]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5C5F66] mb-1">
                Alamat Lengkap
              </label>
              <textarea
                rows={2}
                value={kop.address}
                onChange={(e) => handleFieldChange('address', e.target.value)}
                placeholder="Jl. Jenderal Sudirman Kav. 52-53, Jakarta Selatan"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-[#0D9488]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#5C5F66] mb-1">
                  Nomor Telepon / WhatsApp
                </label>
                <input
                  type="text"
                  value={kop.phone}
                  onChange={(e) => handleFieldChange('phone', e.target.value)}
                  placeholder="(021) 555-0189"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-[#0D9488]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5C5F66] mb-1">
                  Email Perusahaan
                </label>
                <input
                  type="email"
                  value={kop.email}
                  onChange={(e) => handleFieldChange('email', e.target.value)}
                  placeholder="finance@perusahaan.co.id"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-[#0D9488]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#5C5F66] mb-1">
                  Website
                </label>
                <input
                  type="text"
                  value={kop.website}
                  onChange={(e) => handleFieldChange('website', e.target.value)}
                  placeholder="https://perusahaan.co.id"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-[#0D9488]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5C5F66] mb-1">
                  NPWP (Opsional)
                </label>
                <input
                  type="text"
                  value={kop.npwp}
                  onChange={(e) => handleFieldChange('npwp', e.target.value)}
                  placeholder="01.234.567.8-012.000"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-[#0D9488]"
                />
              </div>
            </div>
          </div>

          {/* Signature Footer Config */}
          <div className="pt-4 border-t border-slate-200 space-y-4">
            <h4 className="text-sm font-bold text-[#0B2524]">
              Pengaturan Tanda Tangan Bawah PDF
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#5C5F66] mb-1">
                  Kota Terbit
                </label>
                <input
                  type="text"
                  value={kop.city}
                  onChange={(e) => handleFieldChange('city', e.target.value)}
                  placeholder="Jakarta"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-[#0D9488]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5C5F66] mb-1">
                  Jabatan Penanda Tangan
                </label>
                <input
                  type="text"
                  value={kop.signerTitle}
                  onChange={(e) =>
                    handleFieldChange('signerTitle', e.target.value)
                  }
                  placeholder="Direktur Keuangan"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-[#0D9488]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5C5F66] mb-1">
                  Nama Penanggung Jawab
                </label>
                <input
                  type="text"
                  value={kop.signerName}
                  onChange={(e) =>
                    handleFieldChange('signerName', e.target.value)
                  }
                  placeholder="Andi Pratama, S.E., Ak."
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-[#0D9488]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Live Preview Sheet */}
        <div className="lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0B2524]">
              Live Preview Kop Laporan
            </h3>
            <span className="text-xs text-[#5C5F66]">
              Diperbarui otomatis saat mengetik
            </span>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
            <KopPreview kop={kop} showSignature />
          </div>
        </div>
      </div>
    </div>
  );
}

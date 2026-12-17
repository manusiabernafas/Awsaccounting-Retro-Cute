'use client';

import React from 'react';
import Image from 'next/image';
import type { KopLaporan } from '@/lib/types';
import { formatLongDateID } from '@/lib/accounting-data';

interface KopPreviewProps {
  kop: KopLaporan;
  showSignature?: boolean;
}

export default function KopPreview({
  kop,
  showSignature = false,
}: KopPreviewProps) {
  const isCentered = kop.logoPosition === 'center';
  const contactItems = [
    kop.phone ? `Telp: ${kop.phone}` : null,
    kop.email ? `Email: ${kop.email}` : null,
    kop.website ? `Web: ${kop.website}` : null,
    kop.npwp ? `NPWP: ${kop.npwp}` : null,
  ].filter(Boolean);

  return (
    <div className="w-full">
      <div
        className={`flex gap-4 pb-4 ${
          isCentered
            ? 'flex-col items-center text-center'
            : 'flex-col sm:flex-row sm:items-center text-left'
        }`}
      >
        {kop.logoBase64 ? (
          <Image
            src={kop.logoBase64}
            alt={`Logo ${kop.companyName || 'Perusahaan'}`}
            width={80}
            height={80}
            referrerPolicy="no-referrer"
            className="w-16 h-16 sm:w-20 sm:h-20 object-contain shrink-0 rounded-lg border border-slate-200 bg-white p-1"
          />
        ) : (
          <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-lg border border-dashed border-slate-300 bg-[#F8FAF9] flex items-center justify-center text-[11px] font-medium text-[#5C5F66] text-center px-1">
            Logo Belum Diunggah
          </div>
        )}

        <div className="min-w-0 flex-1">
          <h3 className="text-lg sm:text-xl font-bold text-[#0B2524] tracking-tight break-words">
            {kop.companyName || 'Nama Perusahaan / Instansi'}
          </h3>
          {kop.businessField && (
            <p className="text-xs sm:text-sm font-semibold text-[#0D9488] mt-0.5">
              {kop.businessField}
            </p>
          )}
          {kop.address && (
            <p className="text-xs text-[#5C5F66] mt-1 leading-relaxed">
              {kop.address}
            </p>
          )}
          {contactItems.length > 0 && (
            <p className="text-xs text-[#5C5F66] mt-0.5 leading-relaxed">
              {contactItems.join(' · ')}
            </p>
          )}
        </div>
      </div>

      {/* Double Official Divider Line */}
      <div className="space-y-1">
        <div className="h-[3px] w-full bg-[#0B2524]" />
        <div className="h-[1px] w-full bg-[#0D9488]" />
      </div>

      {showSignature && (
        <div className="mt-8 flex justify-end">
          <div className="w-60 text-left text-xs text-[#141416]">
            <p>
              {kop.city || 'Jakarta'}, {formatLongDateID()}
            </p>
            <p className="text-[#5C5F66] mt-0.5">
              {kop.signerTitle || 'Direktur Keuangan'}
            </p>
            <div className="h-14" />
            <p className="font-bold border-b border-[#0B2524] pb-1 inline-block min-w-[180px]">
              {kop.signerName || 'Nama Penanggung Jawab'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

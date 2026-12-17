'use client';

import React, { useState } from 'react';
import { Menu, Plus, X } from 'lucide-react';
import type { NavTab } from '@/lib/types';
import { PixelMascotMini } from './PixelArtAssets';

interface NavbarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onNewJournal: () => void;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string }> = [
  { id: 'ringkasan', label: 'Ringkasan' },
  { id: 'jurnal', label: 'Jurnal Umum' },
  { id: 'invoice', label: 'Invoice' },
  { id: 'laporan', label: 'Laporan' },
  { id: 'kop', label: 'Kop Laporan' },
];

export default function Navbar({
  activeTab,
  onSelectTab,
  onNewJournal,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (tab: NavTab) => {
    onSelectTab(tab);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F8FAF9]/95 backdrop-blur-sm border-b border-slate-200/80 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Mark */}
        <button
          type="button"
          onClick={() => handleNavClick('ringkasan')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0D9488] rounded-md"
        >
          <PixelMascotMini className="w-7 h-7" />
          <span className="font-pixel text-xl sm:text-2xl font-bold tracking-tight text-[#0B2524]">
            Awsaccounting
          </span>
        </button>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C5F66]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0D9488] ${
                  isActive
                    ? 'text-[#0D9488] font-semibold'
                    : 'text-[#5C5F66] hover:text-[#141416]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[2px] h-0.5 bg-[#0D9488]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary CTA */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onNewJournal}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D9488]"
          >
            <Plus className="w-4 h-4" />
            <span>Jurnal Baru</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            className="md:hidden p-2 rounded-lg text-[#141416] hover:bg-slate-200/70 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Navigasi seluler"
          className="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-col gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#E6F7F5] text-[#0D9488] font-semibold'
                    : 'text-[#5C5F66] hover:bg-slate-50 hover:text-[#141416]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}

'use client';

import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { RotateCcw } from 'lucide-react';
import type {
  AIDraftJournal,
  InvoiceItem,
  InvoiceStatus,
  JournalEntry,
  KopLaporan,
  NavTab,
} from '@/lib/types';
import {
  INITIAL_INVOICES,
  INITIAL_JOURNALS,
  INITIAL_KOP_LAPORAN,
} from '@/lib/accounting-data';
import { useLocalStorageState } from '@/lib/use-local-storage';
import Navbar from './Navbar';
import HeroSection from './HeroSection';
import DashboardModule from './DashboardModule';
import JournalModule from './JournalModule';
import InvoiceModule from './InvoiceModule';
import ReportsModule from './ReportsModule';
import KopSettingsModule from './KopSettingsModule';

const STORAGE_KEYS = {
  journals: 'awsaccounting_journals_v1',
  invoices: 'awsaccounting_invoices_v1',
  kop: 'awsaccounting_kop_v1',
};

const MODULE_TABS: Array<{ id: NavTab; label: string }> = [
  { id: 'ringkasan', label: 'Ringkasan' },
  { id: 'jurnal', label: 'Jurnal Umum' },
  { id: 'invoice', label: 'Invoice & Tagihan' },
  { id: 'laporan', label: 'Laporan Keuangan' },
  { id: 'kop', label: 'Kop Laporan' },
];

export default function AwsaccountingApp() {
  const [activeTab, setActiveTab] = useState<NavTab>('ringkasan');
  const [journals, setJournals] = useLocalStorageState<JournalEntry[]>(
    STORAGE_KEYS.journals,
    INITIAL_JOURNALS
  );
  const [invoices, setInvoices] = useLocalStorageState<InvoiceItem[]>(
    STORAGE_KEYS.invoices,
    INITIAL_INVOICES
  );
  const [kopLaporan, setKopLaporan] = useLocalStorageState<KopLaporan>(
    STORAGE_KEYS.kop,
    INITIAL_KOP_LAPORAN
  );
  const [isJournalModalOpen, setIsJournalModalOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const workspaceRef = useRef<HTMLDivElement | null>(null);

  const scrollToWorkspace = () => {
    workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectTab = (tab: NavTab) => {
    setActiveTab(tab);
    scrollToWorkspace();
  };

  const handleNewJournalShortcut = () => {
    setActiveTab('jurnal');
    setIsJournalModalOpen(true);
    scrollToWorkspace();
  };

  const handleSaveAIDraft = (draft: AIDraftJournal) => {
    const newEntry: JournalEntry = {
      id: `jrn-${Date.now()}`,
      date: draft.date,
      reference: draft.reference,
      description: draft.description,
      source: 'ai',
      createdAt: new Date().toISOString(),
      lines: draft.lines.map((l, idx) => ({
        id: `ln-${Date.now()}-${idx}`,
        accountCode: l.accountCode,
        debit: Number(l.debit) || 0,
        credit: Number(l.credit) || 0,
      })),
    };
    setJournals((prev) => [newEntry, ...prev]);
  };

  const handleAddJournal = (entry: Omit<JournalEntry, 'id' | 'createdAt'>) => {
    const created: JournalEntry = {
      ...entry,
      id: `jrn-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setJournals((prev) => [created, ...prev]);
  };

  const handleUpdateJournal = (updated: JournalEntry) => {
    setJournals((prev) => prev.map((j) => (j.id === updated.id ? updated : j)));
  };

  const handleDeleteJournal = (id: string) => {
    setJournals((prev) => prev.filter((j) => j.id !== id));
  };

  const handleAddInvoice = (item: Omit<InvoiceItem, 'id'>) => {
    const created: InvoiceItem = {
      ...item,
      id: `inv-${Date.now()}`,
    };
    setInvoices((prev) => [created, ...prev]);
  };

  const handleUpdateInvoiceStatus = (id: string, status: InvoiceStatus) => {
    setInvoices((prev) =>
      prev.map((inv) => (inv.id === id ? { ...inv, status } : inv))
    );
  };

  const handleDeleteInvoice = (id: string) => {
    setInvoices((prev) => prev.filter((inv) => inv.id !== id));
  };

  const handleResetDemoData = () => {
    setJournals(INITIAL_JOURNALS);
    setInvoices(INITIAL_INVOICES);
    setKopLaporan(INITIAL_KOP_LAPORAN);
    setConfirmReset(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAF9] text-[#141416]">
      <Navbar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onNewJournal={handleNewJournalShortcut}
      />

      <HeroSection
        onSaveDraftJournal={handleSaveAIDraft}
        onNavigateModule={handleSelectTab}
      />

      {/* Main ERP Workspace */}
      <main
        ref={workspaceRef}
        id="workspace"
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10"
      >
        {/* Workspace Toolbar: Module Tabs + Reset Demo Data */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 no-print">
          <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl overflow-x-auto max-w-full">
            {MODULE_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                    isActive
                      ? 'bg-[#0D9488] text-white'
                      : 'text-[#5C5F66] hover:text-[#141416] hover:bg-[#F8FAF9]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {confirmReset ? (
              <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs">
                <span className="text-[#5C5F66] font-medium">
                  Reset semua data demo?
                </span>
                <button
                  type="button"
                  onClick={handleResetDemoData}
                  className="px-2 py-1 rounded bg-[#EF4444] text-white font-semibold hover:bg-red-700 cursor-pointer"
                >
                  Ya, Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2 py-1 rounded bg-slate-100 text-[#5C5F66] font-medium hover:bg-slate-200 cursor-pointer"
                >
                  Batal
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-[#5C5F66] bg-white border border-slate-200 hover:text-[#0B2524] hover:border-[#0D9488] transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Data Demo</span>
              </button>
            )}
          </div>
        </div>

        {/* Active Module Content with Crisp Motion Transition */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeTab === 'ringkasan' && (
              <DashboardModule
                journals={journals}
                invoices={invoices}
                onNavigateTab={handleSelectTab}
              />
            )}
            {activeTab === 'jurnal' && (
              <JournalModule
                journals={journals}
                onAddJournal={handleAddJournal}
                onUpdateJournal={handleUpdateJournal}
                onDeleteJournal={handleDeleteJournal}
                isCreateModalOpen={isJournalModalOpen}
                onOpenCreateModal={() => setIsJournalModalOpen(true)}
                onCloseCreateModal={() => setIsJournalModalOpen(false)}
              />
            )}
            {activeTab === 'invoice' && (
              <InvoiceModule
                invoices={invoices}
                onAddInvoice={handleAddInvoice}
                onUpdateStatus={handleUpdateInvoiceStatus}
                onDeleteInvoice={handleDeleteInvoice}
              />
            )}
            {activeTab === 'laporan' && (
              <ReportsModule
                journals={journals}
                invoices={invoices}
                kopLaporan={kopLaporan}
                onNavigateTab={handleSelectTab}
              />
            )}
            {activeTab === 'kop' && (
              <KopSettingsModule
                kop={kopLaporan}
                journals={journals}
                onChangeKop={setKopLaporan}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 px-4 sm:px-6 lg:px-8 no-print">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#5C5F66]">
          <p>
            <span className="font-pixel text-sm font-bold text-[#0B2524] mr-2">
              Awsaccounting
            </span>
            Sistem ERP Finance &amp; Accounting Double-Entry Berbahasa Indonesia
          </p>
          <p>Data tersimpan otomatis secara lokal di browser Anda.</p>
        </div>
      </footer>
    </div>
  );
}

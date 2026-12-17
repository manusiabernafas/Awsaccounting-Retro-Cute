import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { InvoiceItem, JournalEntry, KopLaporan } from './types';
import {
  ACCOUNT_MAP,
  computeProfitAndLoss,
  computeTrialBalance,
  formatDateID,
  formatLongDateID,
  formatRupiah,
  formatTodayISO,
} from './accounting-data';

function getKopHeaderRows(kop: KopLaporan, reportTitle: string): string[][] {
  const contactLine = [
    kop.phone ? `Telp: ${kop.phone}` : '',
    kop.email ? `Email: ${kop.email}` : '',
    kop.website ? `Web: ${kop.website}` : '',
  ]
    .filter(Boolean)
    .join(' | ');

  return [
    [kop.companyName || 'Awsaccounting ERP'],
    [kop.businessField || 'Laporan Keuangan Resmi'],
    [kop.address || '-'],
    [contactLine + (kop.npwp ? ` | NPWP: ${kop.npwp}` : '')],
    [`Dokumen: ${reportTitle}`, `Tanggal Cetak: ${formatLongDateID()}`],
    [],
  ];
}

export function exportToExcel(params: {
  journals: JournalEntry[];
  invoices: InvoiceItem[];
  kopLaporan: KopLaporan;
}): string {
  const { journals, invoices, kopLaporan } = params;
  const wb = XLSX.utils.book_new();
  const today = formatTodayISO();

  // Sheet 1: Jurnal_Umum
  const jurnalHeader = getKopHeaderRows(kopLaporan, 'Jurnal Umum (General Journal)');
  const jurnalTableHead = [
    'Tanggal',
    'Referensi',
    'Keterangan Transaksi',
    'Kode Akun',
    'Nama Akun',
    'Debit (Rp)',
    'Kredit (Rp)',
  ];
  const jurnalRows: Array<Array<string | number>> = [];
  let sumDebit = 0;
  let sumCredit = 0;

  for (const entry of journals) {
    entry.lines.forEach((line, idx) => {
      const acc = ACCOUNT_MAP[line.accountCode];
      sumDebit += line.debit;
      sumCredit += line.credit;
      jurnalRows.push([
        idx === 0 ? entry.date : '',
        idx === 0 ? entry.reference : '',
        idx === 0 ? entry.description : '',
        line.accountCode,
        acc?.name ?? line.accountCode,
        line.debit,
        line.credit,
      ]);
    });
  }
  jurnalRows.push(['', '', 'TOTAL KESELURUHAN', '', '', sumDebit, sumCredit]);

  const wsJurnal = XLSX.utils.aoa_to_sheet([
    ...jurnalHeader,
    jurnalTableHead,
    ...jurnalRows,
  ]);
  wsJurnal['!cols'] = [
    { wch: 13 },
    { wch: 15 },
    { wch: 42 },
    { wch: 12 },
    { wch: 24 },
    { wch: 18 },
    { wch: 18 },
  ];
  XLSX.utils.book_append_sheet(wb, wsJurnal, 'Jurnal_Umum');

  // Sheet 2: Laba_Rugi
  const pnl = computeProfitAndLoss(journals);
  const pnlHeader = getKopHeaderRows(kopLaporan, 'Laporan Laba Rugi (Profit & Loss)');
  const pnlRows: Array<Array<string | number>> = [
    ['Kode Akun', 'Komponen Akun', 'Kategori', 'Jumlah (Rp)'],
    ...pnl.revenues.map((r) => [r.account.code, r.account.name, 'Pendapatan', r.amount]),
    ['', 'Total Pendapatan', '', pnl.totalRevenue],
    [],
    ...pnl.expenses.map((e) => [e.account.code, e.account.name, 'Beban', e.amount]),
    ['', 'Total Beban', '', pnl.totalExpense],
    [],
    ['', 'LABA / (RUGI) BERSIH', '', pnl.netProfit],
  ];
  const wsPnl = XLSX.utils.aoa_to_sheet([...pnlHeader, ...pnlRows]);
  wsPnl['!cols'] = [{ wch: 12 }, { wch: 32 }, { wch: 16 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, wsPnl, 'Laba_Rugi');

  // Sheet 3: Invoice_Tagihan
  const invHeader = getKopHeaderRows(kopLaporan, 'Daftar Invoice & Tagihan (AR / AP)');
  const invTableHead = [
    'No. Dokumen',
    'Jenis',
    'Pihak Terkait',
    'Deskripsi',
    'Tgl Terbit',
    'Jatuh Tempo',
    'Nominal (Rp)',
    'Status',
  ];
  const invRows = invoices.map((inv) => [
    inv.invoiceNumber,
    inv.kind === 'piutang' ? 'Piutang (Penjualan)' : 'Utang (Vendor)',
    inv.partyName,
    inv.description,
    inv.issueDate,
    inv.dueDate,
    inv.amount,
    inv.status,
  ]);
  const wsInv = XLSX.utils.aoa_to_sheet([
    ...invHeader,
    invTableHead,
    ...invRows,
  ]);
  wsInv['!cols'] = [
    { wch: 20 },
    { wch: 20 },
    { wch: 28 },
    { wch: 38 },
    { wch: 13 },
    { wch: 13 },
    { wch: 18 },
    { wch: 14 },
  ];
  XLSX.utils.book_append_sheet(wb, wsInv, 'Invoice_Tagihan');

  const filename = `awsaccounting-laporan-${today}.xlsx`;
  XLSX.writeFile(wb, filename);
  return filename;
}

export function exportToPdf(params: {
  journals: JournalEntry[];
  kopLaporan: KopLaporan;
  section?: 'all' | 'laba-rugi' | 'neraca-saldo' | 'jurnal';
}): string {
  const { journals, kopLaporan, section = 'all' } = params;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 14;
  const today = formatTodayISO();
  let y = 14;

  // Render Custom Kop Laporan
  const isCentered = kopLaporan.logoPosition === 'center';
  const hasLogo = Boolean(kopLaporan.logoBase64);

  if (hasLogo && kopLaporan.logoBase64) {
    try {
      const imgType = kopLaporan.logoBase64.includes('image/png') ? 'PNG' : 'JPEG';
      if (isCentered) {
        doc.addImage(kopLaporan.logoBase64, imgType, pageWidth / 2 - 10, y, 20, 20);
        y += 23;
      } else {
        doc.addImage(kopLaporan.logoBase64, imgType, margin, y, 20, 20);
      }
    } catch {
      // Skip invalid image gracefully
    }
  }

  const textX = !isCentered && hasLogo ? margin + 25 : isCentered ? pageWidth / 2 : margin;
  const alignOpt = isCentered ? ('center' as const) : ('left' as const);
  let headerTextY = y + 4;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(11, 37, 36); // #0B2524
  doc.text(kopLaporan.companyName || 'Awsaccounting', textX, headerTextY, {
    align: alignOpt,
  });
  headerTextY += 5;

  if (kopLaporan.businessField) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(13, 148, 136); // #0D9488
    doc.text(kopLaporan.businessField, textX, headerTextY, { align: alignOpt });
    headerTextY += 4.5;
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(92, 95, 102); // #5C5F66
  if (kopLaporan.address) {
    doc.text(kopLaporan.address, textX, headerTextY, {
      align: alignOpt,
      maxWidth: pageWidth - margin * 2 - (!isCentered && hasLogo ? 25 : 0),
    });
    headerTextY += 4.2;
  }

  const contacts = [
    kopLaporan.phone ? `Telp: ${kopLaporan.phone}` : '',
    kopLaporan.email ? `Email: ${kopLaporan.email}` : '',
    kopLaporan.website ? `Web: ${kopLaporan.website}` : '',
    kopLaporan.npwp ? `NPWP: ${kopLaporan.npwp}` : '',
  ]
    .filter(Boolean)
    .join('  |  ');

  if (contacts) {
    doc.text(contacts, textX, headerTextY, {
      align: alignOpt,
      maxWidth: pageWidth - margin * 2 - (!isCentered && hasLogo ? 25 : 0),
    });
    headerTextY += 4;
  }

  const dividerY = Math.max(headerTextY + 2, !isCentered && hasLogo ? y + 23 : headerTextY + 2);
  doc.setDrawColor(11, 37, 36);
  doc.setLineWidth(0.9);
  doc.line(margin, dividerY, pageWidth - margin, dividerY);
  doc.setDrawColor(13, 148, 136);
  doc.setLineWidth(0.35);
  doc.line(margin, dividerY + 1.4, pageWidth - margin, dividerY + 1.4);

  y = dividerY + 8;

  // Document Title
  const docTitle =
    section === 'laba-rugi'
      ? 'LAPORAN LABA RUGI'
      : section === 'neraca-saldo'
        ? 'NERACA SALDO (TRIAL BALANCE)'
        : section === 'jurnal'
          ? 'BUKU JURNAL UMUM'
          : 'LAPORAN KEUANGAN LENGKAP';

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(20, 20, 22);
  doc.text(docTitle, pageWidth / 2, y, { align: 'center' });
  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(92, 95, 102);
  doc.text(`Dicetak pada: ${formatLongDateID()}`, pageWidth / 2, y, {
    align: 'center',
  });
  y += 7;

  // Section 1: Laba Rugi
  if (section === 'all' || section === 'laba-rugi') {
    const pnl = computeProfitAndLoss(journals);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(11, 37, 36);
    doc.text('1. Ringkasan Laba Rugi', margin, y);
    y += 3;

    const pnlBody: Array<Array<string>> = [
      ...pnl.revenues.map((r) => [
        r.account.code,
        r.account.name,
        'Pendapatan',
        formatRupiah(r.amount),
      ]),
      ['', 'Total Pendapatan', '', formatRupiah(pnl.totalRevenue)],
      ...pnl.expenses.map((e) => [
        e.account.code,
        e.account.name,
        'Beban',
        formatRupiah(e.amount),
      ]),
      ['', 'Total Beban', '', formatRupiah(pnl.totalExpense)],
      ['', 'LABA / (RUGI) BERSIH', '', formatRupiah(pnl.netProfit)],
    ];

    autoTable(doc, {
      startY: y,
      head: [['Kode', 'Nama Akun', 'Kategori', 'Nominal']],
      body: pnlBody,
      margin: { left: margin, right: margin },
      styles: { fontSize: 8.5, cellPadding: 2.5, textColor: [20, 20, 22] },
      headStyles: { fillColor: [13, 148, 136], textColor: [255, 255, 255], fontStyle: 'bold' },
      columnStyles: {
        0: { cellWidth: 20 },
        3: { halign: 'right', fontStyle: 'bold' },
      },
      didParseCell: (data) => {
        const rawRow = Array.isArray(data.row.raw) ? data.row.raw : [];
        const text = String(rawRow[1] ?? '');
        if (
          text === 'Total Pendapatan' ||
          text === 'Total Beban' ||
          text === 'LABA / (RUGI) BERSIH'
        ) {
          data.cell.styles.fillColor = [230, 247, 245];
          data.cell.styles.fontStyle = 'bold';
        }
      },
    });

    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;
  }

  // Section 2: Neraca Saldo
  if (section === 'all' || section === 'neraca-saldo') {
    if (y > 235) {
      doc.addPage();
      y = 16;
    }
    const trial = computeTrialBalance(journals);
    const totalEndDebit = trial.reduce((s, r) => s + r.endingDebit, 0);
    const totalEndCredit = trial.reduce((s, r) => s + r.endingCredit, 0);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(11, 37, 36);
    doc.text(section === 'all' ? '2. Neraca Saldo' : 'Neraca Saldo', margin, y);
    y += 3;

    autoTable(doc, {
      startY: y,
      head: [['Kode', 'Nama Akun', 'Tipe', 'Saldo Debit', 'Saldo Kredit']],
      body: [
        ...trial.map((r) => [
          r.account.code,
          r.account.name,
          r.account.type,
          r.endingDebit > 0 ? formatRupiah(r.endingDebit) : '-',
          r.endingCredit > 0 ? formatRupiah(r.endingCredit) : '-',
        ]),
        [
          '',
          'TOTAL NERACA SALDO',
          '',
          formatRupiah(totalEndDebit),
          formatRupiah(totalEndCredit),
        ],
      ],
      margin: { left: margin, right: margin },
      styles: { fontSize: 8.5, cellPadding: 2.5, textColor: [20, 20, 22] },
      headStyles: { fillColor: [13, 148, 136], textColor: [255, 255, 255], fontStyle: 'bold' },
      columnStyles: {
        0: { cellWidth: 16 },
        3: { halign: 'right' },
        4: { halign: 'right' },
      },
      didParseCell: (data) => {
        const rawRow = Array.isArray(data.row.raw) ? data.row.raw : [];
        if (String(rawRow[1] ?? '') === 'TOTAL NERACA SALDO') {
          data.cell.styles.fillColor = [230, 247, 245];
          data.cell.styles.fontStyle = 'bold';
        }
      },
    });

    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;
  }

  // Section 3: Jurnal Umum
  if (section === 'all' || section === 'jurnal') {
    if (y > 225) {
      doc.addPage();
      y = 16;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(11, 37, 36);
    doc.text(section === 'all' ? '3. Rincian Jurnal Umum' : 'Rincian Jurnal Umum', margin, y);
    y += 3;

    const jRows: Array<Array<string>> = [];
    let totalD = 0;
    let totalC = 0;
    for (const entry of journals) {
      entry.lines.forEach((line, idx) => {
        const acc = ACCOUNT_MAP[line.accountCode];
        totalD += line.debit;
        totalC += line.credit;
        jRows.push([
          idx === 0 ? formatDateID(entry.date) : '',
          idx === 0 ? `${entry.reference}\n${entry.description}` : '',
          `${line.accountCode} - ${acc?.name ?? line.accountCode}`,
          line.debit > 0 ? formatRupiah(line.debit) : '-',
          line.credit > 0 ? formatRupiah(line.credit) : '-',
        ]);
      });
    }
    jRows.push(['', 'TOTAL JURNAL UMUM', '', formatRupiah(totalD), formatRupiah(totalC)]);

    autoTable(doc, {
      startY: y,
      head: [['Tanggal', 'Ref & Keterangan', 'Akun', 'Debit', 'Kredit']],
      body: jRows,
      margin: { left: margin, right: margin },
      styles: { fontSize: 8, cellPadding: 2.2, textColor: [20, 20, 22] },
      headStyles: { fillColor: [13, 148, 136], textColor: [255, 255, 255], fontStyle: 'bold' },
      columnStyles: {
        0: { cellWidth: 22 },
        3: { halign: 'right' },
        4: { halign: 'right' },
      },
      didParseCell: (data) => {
        const rawRow = Array.isArray(data.row.raw) ? data.row.raw : [];
        if (String(rawRow[1] ?? '') === 'TOTAL JURNAL UMUM') {
          data.cell.styles.fillColor = [230, 247, 245];
          data.cell.styles.fontStyle = 'bold';
        }
      },
    });

    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;
  }

  // Signature block at bottom right
  const pageHeight = doc.internal.pageSize.getHeight();
  if (y + 34 > pageHeight - 14) {
    doc.addPage();
    y = 20;
  }

  const signX = pageWidth - margin - 55;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(20, 20, 22);
  doc.text(`${kopLaporan.city || 'Jakarta'}, ${formatLongDateID()}`, signX, y);
  doc.text(kopLaporan.signerTitle || 'Direktur Keuangan', signX, y + 5);

  doc.setFont('helvetica', 'bold');
  doc.text(kopLaporan.signerName || 'Penanggung Jawab', signX, y + 24);
  doc.setDrawColor(11, 37, 36);
  doc.setLineWidth(0.3);
  doc.line(signX, y + 25.5, signX + 52, y + 25.5);

  const filename = `awsaccounting-laporan-${today}.pdf`;
  doc.save(filename);
  return filename;
}

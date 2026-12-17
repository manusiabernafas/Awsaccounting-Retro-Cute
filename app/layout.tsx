import type { Metadata } from 'next';
import { Pixelify_Sans, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const pixelifySans = Pixelify_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-pixelify',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Awsaccounting — ERP Finance & Accounting Indonesia',
  description:
    'Aplikasi ERP Finance & Accounting berbahasa Indonesia dengan asisten jurnal AI, buku besar double-entry, invoice, custom kop laporan, serta export Excel dan PDF.',
  openGraph: {
    title: 'Awsaccounting — ERP Finance & Accounting Indonesia',
    description:
      'Aplikasi ERP Finance & Accounting berbahasa Indonesia dengan asisten jurnal AI, buku besar double-entry, invoice, custom kop laporan, serta export Excel dan PDF.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Awsaccounting — ERP Finance & Accounting Indonesia',
    description:
      'Aplikasi ERP Finance & Accounting berbahasa Indonesia dengan asisten jurnal AI, buku besar double-entry, invoice, custom kop laporan, serta export Excel dan PDF.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      className={`${pixelifySans.variable} ${plusJakartaSans.variable}`}
    >
      <body
        className="font-sans antialiased bg-[#F8FAF9] text-[#141416] selection:bg-[#5EEAD4] selection:text-[#0B2524]"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}

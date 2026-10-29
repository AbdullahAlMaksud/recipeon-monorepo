import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Recipeon Portal | রেসিপিয়ন অ্যাডমিন পোর্টাল',
  description: 'Recipeon (রেসিপিয়ন) ডাটাবেস অ্যাডমিন পোর্টাল - রেসিপি ও উপকরণ ম্যানেজমেন্ট এবং AI রেসিপি ভেরিফিকেশন',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="bn" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@300;400;500;600;700&family=Outfit:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#090d16] text-slate-100 antialiased selection:bg-amber-500/30 selection:text-amber-200">
        <div className="ambient-bg" />
        <div className="relative z-10 min-h-screen flex flex-col">
          {children}
        </div>
      </body>
    </html>
  );
}

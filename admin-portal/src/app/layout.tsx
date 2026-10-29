import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Outfit, Hind_Siliguri } from 'next/font/google';
import './globals.css';
import { I18nProvider } from '@/components/I18nProvider';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ToastProvider } from '@/components/Toast';
import { AdminShell } from '@/components/AdminShell';

const outfit = Outfit({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-outfit',
});

const hindSiliguri = Hind_Siliguri({
  weight: ['300', '400', '500', '600', '700'],
  subsets: ['bengali', 'latin'],
  display: 'swap',
  variable: '--font-hind-siliguri',
});

export const metadata: Metadata = {
  title: 'Recipeon Admin Portal',
  description: 'Manage recipes, ingredients, and AI-generated recipe reviews for Recipeon.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${outfit.variable} ${hindSiliguri.variable}`}>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <I18nProvider>
          <TooltipProvider>
            <ToastProvider>
              <AdminShell>{children}</AdminShell>
            </ToastProvider>
          </TooltipProvider>
        </I18nProvider>
      </body>
    </html>
  );
}

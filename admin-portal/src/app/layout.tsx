import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { I18nProvider } from '@/components/I18nProvider';

import { TooltipProvider } from '@/components/ui/tooltip';

export const metadata: Metadata = {
  title: 'Recipeon Admin Portal',
  description: 'Manage recipes, ingredients, and AI-generated recipe reviews for Recipeon.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@300;400;500;600;700&family=Outfit:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <I18nProvider>
          <TooltipProvider>
            <div className="relative min-h-screen">{children}</div>
          </TooltipProvider>
        </I18nProvider>
      </body>
    </html>
  );
}

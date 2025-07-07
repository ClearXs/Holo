'use client';

import { FontProvider } from '@/context/font-context';
import { Toaster } from '@/components/ui/toaster';
import { Toaster as SonnerToast } from '@/components/ui/sonner';

import '@/index.css';
import NextIntlProvider from '@/context/next-int-context';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='en'>
      <body>
        <FontProvider>
          <NextIntlProvider>{children}</NextIntlProvider>
          <Toaster />
          <SonnerToast />
        </FontProvider>
      </body>
    </html>
  );
}

'use client';

import { FontProvider } from '@/context/font-context';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='en'>
      <body className={`antialiased`}>
        <FontProvider>{children}</FontProvider>
        <Toaster />
      </body>
    </html>
  );
}

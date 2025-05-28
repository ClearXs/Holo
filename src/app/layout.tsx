'use client';

import { FontProvider } from '@/context/font-context';
import { Toaster } from '@/components/ui/toaster';
import '@/index.css';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='en'>
      <body className='antialiased h-svh overflow-hidden'>
        <FontProvider>{children}</FontProvider>
        <Toaster />
      </body>
    </html>
  );
}

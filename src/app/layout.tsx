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
    <html lang='en' className='w-full h-full overflow-hidden'>
      <body className={`antialiased w-full h-full`}>
        <FontProvider>{children}</FontProvider>
        <Toaster />
      </body>
    </html>
  );
}

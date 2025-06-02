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
      <body>
        <FontProvider>{children}</FontProvider>
        <Toaster />
      </body>
    </html>
  );
}

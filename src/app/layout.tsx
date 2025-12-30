import type { Metadata } from 'next';
import { ConfirmProvider } from '@/components/ui/confirm-dialog';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/sonner';
import { AuthProvider } from '@/contexts/auth-context';
import { BluetoothPrinterProvider } from '@/contexts/bluetooth-printer-context';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Resimuka APP',
  description: 'POS APP, created by flexstudio.id',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ConfirmProvider>
          <AuthProvider>
            <BluetoothPrinterProvider>{children}</BluetoothPrinterProvider>
          </AuthProvider>
        </ConfirmProvider>
        <Toaster />
      </body>
    </html>
  );
}

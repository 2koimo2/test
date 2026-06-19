import type { Metadata } from 'next';
import { Geist } from 'next/font/google';
import './globals.css';
import { AppProvider } from '@/context/AppContext';
import GNB from '@/components/GNB';
import QuickAdd from '@/components/QuickAdd';

const geist = Geist({ subsets: ['latin'], variable: '--font-geist-sans' });

export const metadata: Metadata = {
  title: '듀얼모드 플래너',
  description: 'WORK와 LIFE의 균형을 게임처럼 관리하는 개인 플래너',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={`${geist.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <AppProvider>
          <GNB />
          <div className="flex-1">{children}</div>
          <QuickAdd />
        </AppProvider>
      </body>
    </html>
  );
}

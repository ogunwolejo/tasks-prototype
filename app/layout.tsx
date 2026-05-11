import type { Metadata } from 'next';
import { Fredoka } from 'next/font/google'; // ایمپورت فونت
import './globals.css';
import { ThemeProvider } from '@/components/theme-provider';

// تنظیمات فونت
const fredoka = Fredoka({
  subsets: ['latin'],
  variable: '--font-fredoka',
  weight: ['300', '400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: 'DevSprint Tracker',
  description: 'Manage your programming tasks',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${fredoka.variable} font-sans`}>
      <body className="antialiased font-sans">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}

import type { Metadata } from 'next';
import { Providers } from '@/components/Providers';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: 'Relix - Programmable Payout Infrastructure',
  description:
    'Transform crypto transfers into programmable payouts with recovery. Non-custodial claim links backed by smart contracts.',
  keywords: ['crypto', 'payments', 'web3', 'escrow', 'claims'],
  authors: [{ name: 'Relix Protocol' }],
  openGraph: {
    title: 'Relix - Programmable Payout Infrastructure',
    description: 'Transform crypto transfers into programmable payouts with recovery.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-background text-text">
        <Providers>
          <div className="min-h-screen">
            {children}
          </div>
        </Providers>
      </body>
    </html>
  );
}

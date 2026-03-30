import { Hero } from '@/components/Hero';
import { WalletConnect } from '@/components/Providers';

export default function Home() {
  return (
    <main>
      {/* Header */}
      <header className="bg-surface/50 backdrop-blur-xl border-b border-white/10 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-primary rounded-full flex items-center justify-center">
              <span className="text-lg font-bold text-white">⚡</span>
            </div>
            <span className="text-xl font-bold text-text">Relix</span>
          </div>
          <WalletConnect />
        </div>
      </header>

      {/* Hero Section */}
      <Hero />

      {/* Footer */}
      <footer className="bg-surface border-t border-white/10 py-8 text-center text-text-secondary">
        <p>Relix • Programmable Payout Infrastructure</p>
        <p className="text-sm mt-2">Built for Web3 Buildathon</p>
      </footer>
    </main>
  );
}

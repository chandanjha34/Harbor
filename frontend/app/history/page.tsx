'use client';

import { useState, useEffect } from 'react';
import { WalletConnect } from '@/components/Providers';
import { useAccount } from 'wagmi';
import Link from 'next/link';
import { ArrowLeft, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

interface ClaimRecord {
  id: string;
  amount: string;
  token: string;
  type: 'created' | 'claimed';
  status: 'active' | 'claimed' | 'expired' | 'cancelled';
  timestamp: number;
  link?: string;
}

export default function HistoryPage() {
  const { address, isConnected } = useAccount();
  const [claims, setClaims] = useState<ClaimRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock fetch user claims
    setTimeout(() => {
      setClaims([
        {
          id: '0',
          amount: '5.0',
          token: 'ETH',
          type: 'created',
          status: 'active',
          timestamp: Date.now() - 24 * 60 * 60 * 1000,
          link: '/claim/0',
        },
        {
          id: '1',
          amount: '100',
          token: 'mUSDC',
          type: 'created',
          status: 'claimed',
          timestamp: Date.now() - 2 * 24 * 60 * 60 * 1000,
        },
        {
          id: '2',
          amount: '2.5',
          token: 'ETH',
          type: 'claimed',
          status: 'claimed',
          timestamp: Date.now() - 5 * 24 * 60 * 60 * 1000,
        },
      ]);
      setLoading(false);
    }, 500);
  }, [isConnected, address]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-primary/10 border-primary/30 text-primary';
      case 'claimed':
        return 'bg-success/10 border-success/30 text-success';
      case 'expired':
        return 'bg-warning/10 border-warning/30 text-warning';
      case 'cancelled':
        return 'bg-error/10 border-error/30 text-error';
      default:
        return 'bg-surface-light border-surface-light text-text-secondary';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active':
        return '🔄 Active';
      case 'claimed':
        return '✓ Claimed';
      case 'expired':
        return '⏱️ Expired';
      case 'cancelled':
        return '✕ Cancelled';
      default:
        return status;
    }
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-surface to-background">
      {/* Header */}
      <header className="bg-surface/50 backdrop-blur-xl border-b border-white/10 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <div className="w-8 h-8 bg-gradient-primary rounded-full flex items-center justify-center">
              <span className="text-lg font-bold text-white">⚡</span>
            </div>
            <span className="text-xl font-bold text-text">Relix</span>
          </Link>
          <WalletConnect />
        </div>
      </header>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-20">
        <div className="mb-8">
          <Link href="/">
            <button className="flex items-center gap-2 text-text-secondary hover:text-text transition-colors mb-6">
              <ArrowLeft className="w-4 h-4" />
              Go Back
            </button>
          </Link>
          <h1 className="text-4xl font-bold text-text">Claim History</h1>
          <p className="text-text-secondary mt-2">Track all your created and claimed transactions</p>
        </div>

        {!isConnected ? (
          <div className="glass p-8 rounded-2xl text-center">
            <h2 className="text-xl font-semibold text-text mb-4">Connect Wallet</h2>
            <p className="text-text-secondary mb-6">
              Connect your wallet to view your claim history
            </p>
            <WalletConnect />
          </div>
        ) : loading ? (
          <div className="glass p-8 rounded-2xl text-center">
            <div className="animate-pulse">Loading your claims...</div>
          </div>
        ) : claims.length === 0 ? (
          <div className="glass p-8 rounded-2xl text-center">
            <TrendingUp className="w-12 h-12 text-text-secondary mx-auto mb-4 opacity-50" />
            <h2 className="text-xl font-semibold text-text mb-2">No Claims Yet</h2>
            <p className="text-text-secondary mb-6">
              Get started by creating your first claim
            </p>
            <Link href="/app">
              <button className="btn-primary">Create Claim</button>
            </Link>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
          >
            {claims.map((claim, index) => (
              <motion.div
                key={claim.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="card p-6"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-2">
                      <h3 className="text-lg font-semibold text-text">
                        {claim.amount} {claim.token}
                      </h3>
                      <span className={`badge ${getStatusColor(claim.status)}`}>
                        {getStatusLabel(claim.status)}
                      </span>
                    </div>
                    <p className="text-sm text-text-secondary">
                      Claim ID: <code className="font-mono">{claim.id}</code>
                    </p>
                    <p className="text-sm text-text-secondary mt-1">
                      {formatDate(claim.timestamp)}
                    </p>
                  </div>
                  {claim.link && claim.status === 'active' && (
                    <Link href={claim.link}>
                      <button className="btn-secondary">View Link</button>
                    </Link>
                  )}
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </main>
  );
}

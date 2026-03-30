'use client';

import { useState } from 'react';
import { WalletConnect } from '@/components/Providers';
import { CreateClaimForm } from '@/components/CreateClaimForm';
import { ClaimSuccess } from '@/components/ClaimSuccess';
import { ConfigStatus } from '@/components/ConfigStatus';
import Link from 'next/link';
import { useAccount } from 'wagmi';
import { useRelixContract } from '@/hooks/useRelixContract';
import { useConfidentialFlows } from '@/hooks/useConfidentialFlows';

export default function App() {
  const { isConnected, address } = useAccount();
  const { createClaimETH, createClaimERC20 } = useRelixContract();
  const { createReineiraEscrow } = useConfidentialFlows();
  const [claimCreated, setClaimCreated] = useState<{
    claimId: string;
    amount: string;
    token: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>('');

  const handleCreateClaim = async (formData: {
    amount: string;
    token: string;
    receiver: string;
    duration: number;
    mode: 'relix' | 'reineira';
  }) => {
    if (!isConnected) {
      alert('Please connect your wallet first');
      return;
    }

    setLoading(true);
    setStatusMessage('Preparing transaction...');

    try {
      if (formData.mode === 'reineira') {
        if (!address) {
          throw new Error('Wallet address not available');
        }

        setStatusMessage('Creating confidential Reineira escrow...');
        const result = await createReineiraEscrow({
          amount: formData.amount,
          owner: (formData.receiver || address) as `0x${string}`,
        });

        setClaimCreated({
          claimId: result.id || `tx:${result.txHash.slice(0, 10)}`,
          amount: formData.amount,
          token: 'cUSDC',
        });
        return;
      }

      setStatusMessage('Submitting Relix escrow transaction...');
      const txResult =
        formData.token === 'ETH'
          ? await createClaimETH(
              formData.amount,
              formData.receiver,
              formData.duration
            )
          : await createClaimERC20(
              formData.amount,
              formData.receiver,
              formData.duration
            );

      setClaimCreated({
        claimId: txResult.claimId.toString(),
        amount: formData.amount,
        token: formData.token,
      });
    } catch (error) {
      console.error('Error creating claim:', error);
      const message =
        error instanceof Error ? error.message : 'Failed to create claim';
      alert(message);
    } finally {
      setLoading(false);
      setStatusMessage('');
    }
  };

  if (claimCreated) {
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
          </div>
        </header>

        {/* Content */}
        <div className="max-w-7xl mx-auto px-4 py-20">
          <ClaimSuccess {...claimCreated} />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-surface to-background">
      {/* Config Status Alert */}
      <ConfigStatus />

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
        {!isConnected && (
          <div className="bg-warning/10 border border-warning/30 text-warning p-4 rounded-lg mb-8 text-center">
            ⚠️ Please connect your wallet to create claims
          </div>
        )}
        {statusMessage && (
          <div className="bg-primary/10 border border-primary/30 text-primary p-4 rounded-lg mb-8 text-center">
            {statusMessage}
          </div>
        )}
        <CreateClaimForm onSubmit={handleCreateClaim} loading={loading} />
      </div>
    </main>
  );
}

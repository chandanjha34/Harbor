'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { WalletConnect } from '@/components/Providers';
import { ClaimDetails } from '@/components/ClaimDetails';
import { ExpiryCountdown } from '@/components/ExpiryCountdown';
import Link from 'next/link';
import { useAccount } from 'wagmi';
import { formatUnits, zeroAddress } from 'viem';
import { useRelixContract } from '@/hooks/useRelixContract';
import { useConfidentialFlows } from '@/hooks/useConfidentialFlows';

type ClaimUiModel = {
  id: string;
  amount: string;
  token: string;
  creator: string;
  expiry: number;
  claimed: boolean;
  cancelled: boolean;
};

export default function ClaimPage() {
  const params = useParams();
  const claimId = params.id as string;
  const { isConnected } = useAccount();
  const {
    getClaim,
    claimFunds,
    allowPrivateClaimView,
    getEncryptedAmountHandle,
  } = useRelixContract();
  const { decryptUint128Handle } = useConfidentialFlows();
  const [loading, setLoading] = useState(true);
  const [claimData, setClaimData] = useState<ClaimUiModel | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [claimLoading, setClaimLoading] = useState(false);
  const [decrypting, setDecrypting] = useState(false);
  const [encryptedAmountHandle, setEncryptedAmountHandle] = useState<string>('');
  const [decryptedAmount, setDecryptedAmount] = useState<string>('');

  const claimIdBigInt =
    typeof claimId === 'string' && /^\d+$/.test(claimId)
      ? BigInt(claimId)
      : null;

  useEffect(() => {
    const loadClaim = async () => {
      if (claimIdBigInt === null) {
        setError('Invalid claim id. Claim id must be numeric.');
        setLoading(false);
        return;
      }

      try {
        const claim = await getClaim(claimIdBigInt);

        if (claim.amount === 0n && claim.creator === zeroAddress) {
          setError('Claim not found on-chain.');
          setLoading(false);
          return;
        }

        const isEth = claim.tokenAddress === zeroAddress;
        setClaimData({
          id: claimIdBigInt.toString(),
          amount: formatUnits(claim.amount, isEth ? 18 : 6),
          token: isEth ? 'ETH' : 'mUSDC',
          creator: claim.creator,
          expiry: Number(claim.expiryTimestamp),
          claimed: claim.claimed,
          cancelled: claim.cancelled,
        });
      } catch (loadError) {
        const message =
          loadError instanceof Error
            ? loadError.message
            : 'Failed to load claim';
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    loadClaim();
  }, [claimIdBigInt, getClaim]);

  const refreshClaim = async () => {
    if (claimIdBigInt === null) return;

    const claim = await getClaim(claimIdBigInt);
    const isEth = claim.tokenAddress === zeroAddress;
    setClaimData({
      id: claimIdBigInt.toString(),
      amount: formatUnits(claim.amount, isEth ? 18 : 6),
      token: isEth ? 'ETH' : 'mUSDC',
      creator: claim.creator,
      expiry: Number(claim.expiryTimestamp),
      claimed: claim.claimed,
      cancelled: claim.cancelled,
    });
  };

  const handleClaim = async () => {
    if (!isConnected) {
      alert('Please connect your wallet first');
      return;
    }

    if (claimIdBigInt === null) {
      alert('Invalid claim id');
      return;
    }

    setClaimLoading(true);
    try {
      await claimFunds(claimIdBigInt);
      alert('Claim successful!');
      await refreshClaim();
    } catch (err) {
      console.error('Error claiming:', err);
      const message = err instanceof Error ? err.message : 'Failed to claim funds';
      alert(message);
    } finally {
      setClaimLoading(false);
    }
  };

  const handleDecrypt = async () => {
    if (!isConnected) {
      alert('Connect wallet first');
      return;
    }

    if (claimIdBigInt === null) {
      alert('Invalid claim id');
      return;
    }

    setDecrypting(true);
    try {
      await allowPrivateClaimView(claimIdBigInt);
      const encryptedHandle = await getEncryptedAmountHandle(claimIdBigInt);
      setEncryptedAmountHandle(String(encryptedHandle));

      const decrypted = await decryptUint128Handle(encryptedHandle);
      const asBigInt = BigInt(decrypted as string | number | bigint);
      const decimals = claimData?.token === 'ETH' ? 18 : 6;
      setDecryptedAmount(formatUnits(asBigInt, decimals));
    } catch (decryptError) {
      console.error('Decrypt error:', decryptError);
      const message =
        decryptError instanceof Error ? decryptError.message : 'Decrypt failed';
      alert(`Decrypt failed: ${message}`);
    } finally {
      setDecrypting(false);
    }
  };

  if (error) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-background via-surface to-background">
        <header className="bg-surface/50 backdrop-blur-xl border-b border-white/10 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-primary rounded-full flex items-center justify-center">
                <span className="text-lg font-bold text-white">⚡</span>
              </div>
              <span className="text-xl font-bold text-text">Relix</span>
            </Link>
          </div>
        </header>
        <div className="max-w-7xl mx-auto px-4 py-20">
          <div className="glass p-8 rounded-2xl text-center">
            <h1 className="text-2xl font-bold text-error mb-4">❌ Claim Not Found</h1>
            <p className="text-text-secondary mb-6">{error}</p>
            <Link href="/">
              <button className="btn-primary">Go Home</button>
            </Link>
          </div>
        </div>
      </main>
    );
  }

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
      <div className="max-w-2xl mx-auto px-4 py-20">
        {loading ? (
          <div className="glass p-8 rounded-2xl text-center">
            <div className="animate-pulse">Loading claim details...</div>
          </div>
        ) : claimData ? (
          <>
            {!claimData.claimed && !claimData.cancelled && (
              <div className="mb-6 flex justify-center">
                <ExpiryCountdown expiryTimestamp={BigInt(claimData.expiry)} />
              </div>
            )}
            <ClaimDetails
              claimId={claimData.id}
              amount={claimData.amount}
              token={claimData.token}
              creator={claimData.creator}
              expiry={claimData.expiry}
              claimed={claimData.claimed}
              cancelled={claimData.cancelled}
              onClaim={handleClaim}
              loading={claimLoading}
            />
            <div className="glass p-6 rounded-2xl mt-6 space-y-3">
              <h3 className="text-lg font-semibold text-text">Confidential View (CoFHE)</h3>
              <p className="text-sm text-text-secondary">
                Request ACL permission and decrypt encrypted amount with your wallet permit.
              </p>
              <button
                onClick={handleDecrypt}
                disabled={!isConnected || decrypting}
                className="btn-secondary w-full"
              >
                {decrypting ? 'Decrypting...' : 'Decrypt Private Amount'}
              </button>
              {encryptedAmountHandle && (
                <p className="text-xs text-text-secondary break-all">
                  Encrypted handle: {encryptedAmountHandle}
                </p>
              )}
              {decryptedAmount && (
                <p className="text-sm text-success">
                  Decrypted amount: {decryptedAmount} {claimData.token}
                </p>
              )}
            </div>
            {!isConnected && (
              <div className="mt-6 bg-warning/10 border border-warning/30 text-warning p-4 rounded-lg text-center">
                ⚠️ Connect your wallet above to claim these funds
              </div>
            )}
          </>
        ) : null}
      </div>
    </main>
  );
}

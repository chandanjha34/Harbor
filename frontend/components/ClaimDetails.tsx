'use client';

import { ArrowLeft, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';

interface ClaimDetailsProps {
  claimId: string;
  amount: string;
  token: string;
  creator: string;
  expiry: number;
  claimed: boolean;
  cancelled: boolean;
  onClaim?: () => void;
  loading?: boolean;
}

export function ClaimDetails({
  claimId,
  amount,
  token,
  creator,
  expiry,
  claimed,
  cancelled,
  onClaim,
  loading = false,
}: ClaimDetailsProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(claimId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatAddress = (addr: string) => `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  const claimStatus = claimed ? 'Claimed' : cancelled ? 'Cancelled' : 'Active';
  const statusColor = claimed ? 'success' : cancelled ? 'error' : 'primary';

  return (
    <div className="space-y-6">
      <Link href="/">
        <button className="flex items-center gap-2 text-text-secondary hover:text-text transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Go Back
        </button>
      </Link>

      <div className="glass p-8 rounded-2xl space-y-6">
        {/* Status Badge */}
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-text">Claim Details</h1>
          <span
            className={`badge badge-${statusColor}`}
          >
            {claimStatus}
          </span>
        </div>

        {/* Amount Display */}
        <div className="bg-gradient-primary bg-opacity-10 p-6 rounded-xl border border-primary/20">
          <p className="text-text-secondary text-sm mb-2">Amount</p>
          <h2 className="text-4xl font-bold gradient-text">
            {amount} {token}
          </h2>
        </div>

        {/* Claim ID */}
        <div>
          <p className="text-text-secondary text-sm mb-2">Claim ID</p>
          <div className="flex items-center gap-2 bg-surface p-3 rounded-lg border border-surface-light">
            <code className="flex-1 font-mono text-text break-all">{claimId}</code>
            <button
              onClick={handleCopy}
              className="p-2 hover:bg-surface-light rounded transition-colors"
            >
              {copied ? (
                <Check className="w-4 h-4 text-success" />
              ) : (
                <Copy className="w-4 h-4 text-text-secondary" />
              )}
            </button>
          </div>
        </div>

        {/* Creator Info */}
        <div>
          <p className="text-text-secondary text-sm mb-2">Created by</p>
          <p className="font-mono text-text">{formatAddress(creator)}</p>
        </div>

        <div>
          <p className="text-text-secondary text-sm mb-2">Expiry</p>
          <p className="text-text">{new Date(expiry * 1000).toLocaleString()}</p>
        </div>

        {/* Claim Button */}
        {!claimed && !cancelled && (
          <button
            onClick={onClaim}
            disabled={loading}
            className="btn-primary w-full py-4 text-lg font-semibold"
          >
            {loading ? 'Processing...' : 'Claim Funds Now'}
          </button>
        )}

        {/* Status Messages */}
        {claimed && (
          <div className="bg-success/10 border border-success/30 text-success p-4 rounded-lg">
            ✓ Funds have been claimed
          </div>
        )}
        {cancelled && (
          <div className="bg-error/10 border border-error/30 text-error p-4 rounded-lg">
            ✗ This claim has been cancelled
          </div>
        )}
      </div>
    </div>
  );
}

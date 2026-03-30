'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Copy, Check } from 'lucide-react';

interface ClaimSuccessProps {
  claimId: string;
  amount: string;
  token: string;
}

export function ClaimSuccess({ claimId, amount, token }: ClaimSuccessProps) {
  const [copied, setCopied] = useState(false);
  const claimUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/claim/${claimId}`;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(claimUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="glass p-8 rounded-2xl text-center space-y-6"
    >
      <div className="inline-block p-4 bg-success/10 rounded-full">
        <Check className="w-8 h-8 text-success" />
      </div>

      <div>
        <h3 className="text-2xl font-bold text-text mb-2">
          Claim Created Successfully! 🎉
        </h3>
        <p className="text-text-secondary">
          Your {amount} {token} is now secured in the escrow.
        </p>
      </div>

      <div className="bg-surface-light p-4 rounded-lg border border-surface-light">
        <p className="text-text-secondary text-sm mb-2">Claim ID:</p>
        <p className="font-mono text-primary break-all">{claimId}</p>
      </div>

      <div className="space-y-3">
        <p className="text-text-secondary text-sm">
          Share this link with the recipient:
        </p>
        <div className="flex gap-2">
          <input
            type="text"
            value={claimUrl}
            readOnly
            className="input-field flex-1 !bg-surface !text-text-secondary"
          />
          <button
            onClick={handleCopy}
            className="btn-primary flex items-center gap-2"
          >
            {copied ? (
              <Check className="w-4 h-4" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
      </div>

      <div className="pt-4">
        <a
          href="/"
          className="btn-secondary inline-flex items-center gap-2"
        >
          Back to Home
          <ArrowRight className="w-4 h-4" />
        </a>
      </div>
    </motion.div>
  );
}

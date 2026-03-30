'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Send } from 'lucide-react';
import { TOKENS, CLAIM_DURATIONS } from '@/lib/config';

interface CreateClaimFormProps {
  onSubmit?: (data: {
    amount: string;
    token: string;
    receiver: string;
    duration: number;
    mode: 'relix' | 'reineira';
  }) => Promise<void>;
  loading?: boolean;
}

// Validate Ethereum address format
function isValidEthereumAddress(address: string): boolean {
  if (!address) return true; // empty is allowed
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

export function CreateClaimForm({ onSubmit, loading = false }: CreateClaimFormProps) {
  const [formData, setFormData] = useState({
    amount: '',
    token: 'ETH',
    receiver: '',
    duration: 7 * 24 * 60 * 60, // 7 days default
    mode: 'relix' as 'relix' | 'reineira',
  });

  const isReceiverValid = isValidEthereumAddress(formData.receiver);
  const canSubmit = !!formData.amount && isReceiverValid && !loading;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    if (onSubmit) {
      await onSubmit(formData);
    }
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      onSubmit={handleSubmit}
      className="glass p-8 rounded-2xl space-y-6 max-w-2xl mx-auto"
    >
      <h2 className="text-3xl font-bold text-text">Create a Claim</h2>

      <div>
        <label className="block text-text font-medium mb-2">Settlement Mode</label>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setFormData({ ...formData, mode: 'relix' })}
            className={`rounded-lg border px-4 py-3 text-sm transition-all ${
              formData.mode === 'relix'
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-surface-light bg-surface text-text-secondary'
            }`}
          >
            Relix Escrow
          </button>
          <button
            type="button"
            onClick={() => setFormData({ ...formData, mode: 'reineira', token: 'mUSDC' })}
            className={`rounded-lg border px-4 py-3 text-sm transition-all ${
              formData.mode === 'reineira'
                ? 'border-accent bg-accent/10 text-accent-light'
                : 'border-surface-light bg-surface text-text-secondary'
            }`}
          >
            Reineira Confidential
          </button>
        </div>
        <p className="text-xs text-text-secondary mt-2">
          Reineira mode uses confidential USDC escrow rails and requires an owner address.
        </p>
      </div>

      {/* Amount Input */}
      <div>
        <label className="block text-text font-medium mb-2">
          Amount to Send
        </label>
        <div className="flex gap-2">
          <input
            type="number"
            step="0.001"
            placeholder="0.00"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            className="input-field flex-1"
            required
          />
          <select
            value={formData.token}
            onChange={(e) => setFormData({ ...formData, token: e.target.value })}
            className="input-field w-32"
            disabled={formData.mode === 'reineira'}
          >
            {TOKENS.map((token) => (
              <option key={token.symbol} value={token.symbol}>
                {token.icon} {token.symbol}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Receiver Address */}
      <div>
        <label className="block text-text font-medium mb-2">
          Recipient Address (Optional)
        </label>
        <p className="text-text-secondary text-sm mb-2">
          Leave empty to allow anyone to claim. Specify an address to restrict claims.
        </p>
        <input
          type="text"
          placeholder="0x..."
          value={formData.receiver}
          onChange={(e) => setFormData({ ...formData, receiver: e.target.value })}
          className="input-field w-full"
        />
        {formData.receiver && !isValidEthereumAddress(formData.receiver) && (
          <p className="text-red-500 text-xs mt-1">
            ⚠️ Invalid Ethereum address. Must be 42 characters starting with 0x
          </p>
        )}
      </div>

      {/* Expiry Duration */}
      <div>
        <label className="block text-text font-medium mb-2">
          Expiry Duration
        </label>
        <select
          value={formData.duration}
          onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
          className="input-field w-full"
        >
          {CLAIM_DURATIONS.map((duration) => (
            <option key={duration.seconds} value={duration.seconds}>
              {duration.label}
            </option>
          ))}
        </select>
      </div>

      {/* Info Box */}
      <div className="bg-primary/10 border border-primary/20 p-4 rounded-lg">
        <p className="text-sm text-text-secondary">
          💡 <span className="font-semibold">Tip:</span> You can reclaim unclaimed funds
          after expiry, or cancel anytime to get an instant refund.
        </p>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={!canSubmit}
        className="btn-primary w-full py-4 font-semibold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Send className="w-4 h-4" />
        {loading ? 'Creating Claim...' : 'Create Claim'}
      </button>
    </motion.form>
  );
}

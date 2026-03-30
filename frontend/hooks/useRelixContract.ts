'use client';

import { useCallback } from 'react';
import { useAccount, usePublicClient, useWalletClient } from 'wagmi';
import {
  formatUnits,
  parseEther,
  parseUnits,
  parseEventLogs,
  zeroAddress,
} from 'viem';
import { waitForTransactionReceipt } from '@wagmi/core';
import { RELIX_ADDRESS, MOCK_USDC_ADDRESS } from '@/lib/config';
import RelixEscrowAbi from '@/lib/abis/RelixEscrow.json';
import MockUSDCAbi from '@/lib/abis/MockUSDC.json';
import { wagmiConfig } from '@/lib/wagmi';

export interface ClaimView {
  creator: `0x${string}`;
  allowedReceiver: `0x${string}`;
  tokenAddress: `0x${string}`;
  amount: bigint;
  expiryTimestamp: bigint;
  claimed: boolean;
  cancelled: boolean;
}

export function useRelixContract() {
  const RPC_GAS_CAP = 16_777_216n;
  const GAS_HEADROOM = 200_000n;
  const SAFE_GAS_CAP = RPC_GAS_CAP - GAS_HEADROOM;
  const { address } = useAccount();
  const { data: walletClient } = useWalletClient();
  const publicClient = usePublicClient();
  const contractAddress = RELIX_ADDRESS as `0x${string}`;

  const assertRelixConfigured = useCallback(() => {
    if (contractAddress === zeroAddress) {
      throw new Error(
        'Relix contract is not configured. Set NEXT_PUBLIC_RELIX_ADDRESS in your environment variables and redeploy/restart the app.'
      );
    }
  }, [contractAddress]);

  const assertMockUsdcConfigured = useCallback(() => {
    if (MOCK_USDC_ADDRESS === zeroAddress) {
      throw new Error(
        'Mock USDC address is not configured. Set NEXT_PUBLIC_MOCK_USDC_ADDRESS in your environment variables and redeploy/restart the app.'
      );
    }
  }, []);

  const extractClaimIdFromReceipt = useCallback(
    (logs: readonly unknown[]) => {
      const parsed = parseEventLogs({
        abi: RelixEscrowAbi,
        logs: logs as Parameters<typeof parseEventLogs>[0]['logs'],
        eventName: 'ClaimCreated',
      });

      const first = parsed[0] as { args?: { claimId?: bigint } } | undefined;
      const args = first?.args;
      if (typeof args?.claimId !== 'bigint') {
        throw new Error('Claim was created but claimId was not found in logs.');
      }

      return args.claimId;
    },
    []
  );

  const getSafeRelixGasLimit = useCallback(
    async ({
      functionName,
      args,
      value,
      fallbackGas,
    }: {
      functionName:
        | 'createClaimETH'
        | 'createClaimERC20'
        | 'claim'
        | 'allowPrivateClaimView';
      args: readonly unknown[];
      value?: bigint;
      fallbackGas: bigint;
    }) => {
      if (!publicClient || !address) {
        return fallbackGas;
      }

      try {
        const estimated = await publicClient.estimateContractGas({
          account: address,
          address: contractAddress,
          abi: RelixEscrowAbi,
          functionName,
          args: args as never,
          value,
        });

        const buffered = (estimated * 12n) / 10n;
        return buffered > SAFE_GAS_CAP ? SAFE_GAS_CAP : buffered;
      } catch {
        return fallbackGas > SAFE_GAS_CAP ? SAFE_GAS_CAP : fallbackGas;
      }
    },
    [SAFE_GAS_CAP, address, contractAddress, publicClient]
  );

  const getClaim = useCallback(
    async (claimId: bigint) => {
      if (!publicClient) throw new Error('Public client is not ready');
      assertRelixConfigured();

      const claim = await publicClient.readContract({
        address: contractAddress,
        abi: RelixEscrowAbi,
        functionName: 'getClaim',
        args: [claimId],
      });

      return claim as ClaimView;
    },
    [assertRelixConfigured, contractAddress, publicClient]
  );

  const isClaimValid = useCallback(async (claimId: bigint) => {
    if (!publicClient) throw new Error('Public client is not ready');
    assertRelixConfigured();

    return publicClient.readContract({
      address: contractAddress,
      abi: RelixEscrowAbi,
      functionName: 'isClaimValid',
      args: [claimId],
    }) as Promise<boolean>;
  }, [assertRelixConfigured, contractAddress, publicClient]);

  const isClaimExpired = useCallback(async (claimId: bigint) => {
    if (!publicClient) throw new Error('Public client is not ready');
    assertRelixConfigured();

    return publicClient.readContract({
      address: contractAddress,
      abi: RelixEscrowAbi,
      functionName: 'isClaimExpired',
      args: [claimId],
    }) as Promise<boolean>;
  }, [assertRelixConfigured, contractAddress, publicClient]);

  const createClaimETH = useCallback(
    async (amount: string, receiver: string, duration: number) => {
      if (!walletClient || !address) {
        throw new Error('Connect wallet first');
      }
      assertRelixConfigured();

      const claimReceiver =
        receiver && receiver.length > 0
          ? (receiver as `0x${string}`)
          : zeroAddress;
      const expiry = BigInt(duration);
      const value = parseEther(amount);
      const gas = await getSafeRelixGasLimit({
        functionName: 'createClaimETH',
        args: [claimReceiver, expiry],
        value,
        fallbackGas: 15_000_000n,
      });

      const txHash = await walletClient.writeContract({
        account: address,
        address: contractAddress,
        abi: RelixEscrowAbi,
        functionName: 'createClaimETH',
        args: [claimReceiver, expiry],
        value,
        gas,
      });

      const receipt = await waitForTransactionReceipt(wagmiConfig, {
        hash: txHash,
      });

      const claimId = extractClaimIdFromReceipt(receipt.logs);
      return { txHash, receipt, claimId };
    },
    [
      address,
      assertRelixConfigured,
      contractAddress,
      extractClaimIdFromReceipt,
      getSafeRelixGasLimit,
      walletClient,
    ]
  );

  const createClaimERC20 = useCallback(
    async (amount: string, receiver: string, duration: number) => {
      if (!walletClient || !address) {
        throw new Error('Connect wallet first');
      }
      assertRelixConfigured();
      assertMockUsdcConfigured();

      const parsedAmount = parseUnits(amount, 6);
      const claimReceiver =
        receiver && receiver.length > 0
          ? (receiver as `0x${string}`)
          : zeroAddress;
      const expiry = BigInt(duration);

      const approveHash = await walletClient.writeContract({
        account: address,
        address: MOCK_USDC_ADDRESS,
        abi: MockUSDCAbi,
        functionName: 'approve',
        args: [contractAddress, parsedAmount],
      });

      await waitForTransactionReceipt(wagmiConfig, {
        hash: approveHash,
      });

      const gas = await getSafeRelixGasLimit({
        functionName: 'createClaimERC20',
        args: [MOCK_USDC_ADDRESS, parsedAmount, claimReceiver, expiry],
        fallbackGas: 15_000_000n,
      });

      const txHash = await walletClient.writeContract({
        account: address,
        address: contractAddress,
        abi: RelixEscrowAbi,
        functionName: 'createClaimERC20',
        args: [MOCK_USDC_ADDRESS, parsedAmount, claimReceiver, expiry],
        gas,
      });

      const receipt = await waitForTransactionReceipt(wagmiConfig, {
        hash: txHash,
      });

      const claimId = extractClaimIdFromReceipt(receipt.logs);
      return { txHash, receipt, claimId };
    },
    [
      address,
      assertMockUsdcConfigured,
      assertRelixConfigured,
      contractAddress,
      extractClaimIdFromReceipt,
      getSafeRelixGasLimit,
      walletClient,
    ]
  );

  const claimFunds = useCallback(
    async (claimId: bigint) => {
      if (!walletClient || !address) {
        throw new Error('Connect wallet first');
      }
      assertRelixConfigured();

      const gas = await getSafeRelixGasLimit({
        functionName: 'claim',
        args: [claimId],
        fallbackGas: 1_500_000n,
      });

      const txHash = await walletClient.writeContract({
        account: address,
        address: contractAddress,
        abi: RelixEscrowAbi,
        functionName: 'claim',
        args: [claimId],
        gas,
      });

      const receipt = await waitForTransactionReceipt(wagmiConfig, {
        hash: txHash,
      });

      return { txHash, receipt };
    },
    [
      address,
      assertRelixConfigured,
      contractAddress,
      getSafeRelixGasLimit,
      walletClient,
    ]
  );

  const allowPrivateClaimView = useCallback(
    async (claimId: bigint) => {
      if (!walletClient || !address) {
        throw new Error('Connect wallet first');
      }
      assertRelixConfigured();

      const gas = await getSafeRelixGasLimit({
        functionName: 'allowPrivateClaimView',
        args: [claimId],
        fallbackGas: 1_500_000n,
      });

      const txHash = await walletClient.writeContract({
        account: address,
        address: contractAddress,
        abi: RelixEscrowAbi,
        functionName: 'allowPrivateClaimView',
        args: [claimId],
        gas,
      });

      await waitForTransactionReceipt(wagmiConfig, { hash: txHash });
      return txHash;
    },
    [
      address,
      assertRelixConfigured,
      contractAddress,
      getSafeRelixGasLimit,
      walletClient,
    ]
  );

  const getEncryptedAmountHandle = useCallback(async (claimId: bigint) => {
    if (!publicClient) throw new Error('Public client is not ready');
    assertRelixConfigured();

    return publicClient.readContract({
      address: contractAddress,
      abi: RelixEscrowAbi,
      functionName: 'getEncryptedAmount',
      args: [claimId],
    });
  }, [assertRelixConfigured, contractAddress, publicClient]);

  const formatClaimAmount = useCallback((claim: ClaimView) => {
    const isEth = claim.tokenAddress === zeroAddress;
    return isEth
      ? `${formatUnits(claim.amount, 18)} ETH`
      : `${formatUnits(claim.amount, 6)} mUSDC`;
  }, []);

  return {
    contractAddress,
    getClaim,
    isClaimValid,
    isClaimExpired,
    createClaimETH,
    createClaimERC20,
    claimFunds,
    allowPrivateClaimView,
    getEncryptedAmountHandle,
    formatClaimAmount,
  };
}

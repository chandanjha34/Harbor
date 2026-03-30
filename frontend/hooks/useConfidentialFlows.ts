'use client';

import { useCallback } from 'react';
import { usePublicClient, useWalletClient } from 'wagmi';

export function useConfidentialFlows() {
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();

  const decryptUint128Handle = useCallback(async (ctHash: unknown) => {
    if (!publicClient || !walletClient) {
      throw new Error('Connect wallet first');
    }

    const sdkWeb = await import('@cofhe/sdk/web');
    const sdkChains = await import('@cofhe/sdk/chains');
    const sdkCore = await import('@cofhe/sdk');

    const config = sdkWeb.createCofheConfig({
      supportedChains: [sdkChains.chains.sepolia],
    });

    const cofheClient = sdkWeb.createCofheClient(config);
    await cofheClient.connect(publicClient, walletClient);

    const decryptBuilder = cofheClient.decryptForView(
      ctHash as bigint,
      sdkCore.FheTypes.Uint128
    );

    if (typeof decryptBuilder.withPermit === 'function') {
      return decryptBuilder.withPermit().execute();
    }

    return decryptBuilder.execute();
  }, [publicClient, walletClient]);

  const createReineiraEscrow = useCallback(
    async (params: { amount: string; owner: `0x${string}` }) => {
      if (!walletClient) {
        throw new Error('Connect wallet first');
      }

      const { ReineiraSDK, walletClientToSigner } = await import(
        '@reineira-os/sdk'
      );

      const signer = await walletClientToSigner(walletClient as never);

      const sdk = ReineiraSDK.create({
        network: 'testnet',
        signer,
        rpcUrl: process.env.NEXT_PUBLIC_RPC_URL,
        coordinatorUrl:
          process.env.NEXT_PUBLIC_REINEIRA_COORDINATOR_URL || undefined,
      });

      const escrow = await sdk.escrow.create({
        amount: sdk.usdc(params.amount),
        owner: params.owner,
      });

      await escrow.fund(sdk.usdc(params.amount), { autoApprove: true });

      return {
        id: String(escrow.id ?? ''),
        txHash: escrow.createTx?.hash ?? '',
      };
    },
    [walletClient]
  );

  return {
    decryptUint128Handle,
    createReineiraEscrow,
  };
}

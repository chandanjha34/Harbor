import { http } from 'viem';
import { sepolia } from 'viem/chains';
import { createConfig } from 'wagmi';

export const wagmiConfig = createConfig({
  chains: [sepolia],
  transports: {
    [sepolia.id]: http(
      process.env.NEXT_PUBLIC_RPC_URL ||
        'https://eth-sepolia.g.alchemy.com/v2/demo'
    ),
  },
});


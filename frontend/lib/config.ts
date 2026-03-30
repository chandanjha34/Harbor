// Network and contract configuration
export const SEPOLIA_CHAIN_ID = 11155111;
export const SEPOLIA_RPC_URL = "https://eth-sepolia.g.alchemy.com/v2/demo";

// Contract addresses (update after deployment)
export const RELIX_ADDRESS =
  (process.env.NEXT_PUBLIC_RELIX_ADDRESS || "0x0000000000000000000000000000000000000000") as `0x${string}`;

export const MOCK_USDC_ADDRESS =
  (process.env.NEXT_PUBLIC_MOCK_USDC_ADDRESS || "0x0000000000000000000000000000000000000000") as `0x${string}`;

// Token configuration
export const TOKENS = [
  {
    symbol: "ETH",
    name: "Ethereum",
    address: null,
    decimals: 18,
    icon: "⟠",
  },
  {
    symbol: "mUSDC",
    name: "Mock USDC",
    address: MOCK_USDC_ADDRESS,
    decimals: 6,
    icon: "💵",
  },
];

// Claim durations (in seconds)
export const CLAIM_DURATIONS = [
  { label: "1 hour", seconds: 60 * 60 },
  { label: "1 day", seconds: 24 * 60 * 60 },
  { label: "7 days", seconds: 7 * 24 * 60 * 60 },
  { label: "30 days", seconds: 30 * 24 * 60 * 60 },
  { label: "90 days", seconds: 90 * 24 * 60 * 60 },
];

// UI Configuration
export const ANIMATION_DURATION = 300;
export const TOAST_DURATION = 5000;

// Utility functions for Relix

export function formatAddress(address: string): string {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function formatTokenAmount(
  amount: bigint | string,
  decimals: number = 18
): string {
  if (typeof amount === 'string') {
    return parseFloat(amount).toFixed(2);
  }
  const divisor = BigInt(10 ** decimals);
  const whole = amount / divisor;
  const remainder = amount % divisor;
  const formattedRemainder = remainder
    .toString()
    .padStart(decimals, '0')
    .slice(0, 6);
  return `${whole}.${formattedRemainder}`;
}

export function convertToWei(amount: string, decimals: number = 18): bigint {
  const multiplier = BigInt(10 ** decimals);
  const [whole, decimal] = amount.split('.');
  const wholeAmount = BigInt(whole || 0);
  const decimalAmount = BigInt((decimal || '').padEnd(decimals, '0').slice(0, decimals));
  return wholeAmount * multiplier + decimalAmount;
}

export function isValidEthereumAddress(address: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

export function getExplorerUrl(
  address: string,
  type: 'address' | 'tx' = 'address'
): string {
  const base = 'https://sepolia.etherscan.io';
  return `${base}/${type === 'tx' ? 'tx' : 'address'}/${address}`;
}

export function copyToClipboard(text: string): Promise<boolean> {
  return navigator.clipboard
    .writeText(text)
    .then(() => true)
    .catch(() => false);
}

export function generateClaimUrl(claimId: string): string {
  if (typeof window === 'undefined') return '';
  return `${window.location.origin}/claim/${claimId}`;
}

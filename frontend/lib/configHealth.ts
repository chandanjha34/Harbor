import { RELIX_ADDRESS, MOCK_USDC_ADDRESS } from './config';
import { zeroAddress } from 'viem';

export interface ConfigStatus {
  isConfigured: boolean;
  missingAddresses: string[];
  warnings: string[];
}

export function checkConfigHealth(): ConfigStatus {
  const missingAddresses: string[] = [];
  const warnings: string[] = [];

  if (RELIX_ADDRESS === zeroAddress) {
    missingAddresses.push('NEXT_PUBLIC_RELIX_ADDRESS');
    warnings.push('Relix contract address not configured. Create claim will fail.');
  }

  if (MOCK_USDC_ADDRESS === zeroAddress) {
    missingAddresses.push('NEXT_PUBLIC_MOCK_USDC_ADDRESS');
    warnings.push('Mock USDC address not configured. ERC20 transfers will fail.');
  }

  return {
    isConfigured: missingAddresses.length === 0,
    missingAddresses,
    warnings,
  };
}

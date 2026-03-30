# Relix - Technical Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (Next.js)                    │
│  - React 18 + TypeScript                                │
│  - TailwindCSS + Framer Motion                          │
│  - Wagmi + Viem (Web3 library)                          │
│  - RainbowKit (wallet connection)                       │
└──────────────────┬──────────────────────────────────────┘
                   │
         ┌─────────┴─────────┐
         │  MetaMask         │
         │  Wallet Connect   │
         └─────────┬─────────┘
                   │
         ┌─────────┴──────────────────────────┐
         │                                    │
         │  Ethereum Sepolia (Chain ID: 11155111)
         │                                    │
         ├──────────────────────────────────┤
         │ RelixEscrow Contract              │
         │ - Manages claims                  │
         │ - Holds funds in escrow           │
         │ - Emits events                    │
         └──────────────────────────────────┤
         │ MockUSDC Contract                 │
         │ - Test ERC20 token                │
         │ - For feature testing             │
         └──────────────────────────────────┘
```

## Data Structures

### Claim Struct

```solidity
struct Claim {
    address creator;           // Who created the claim
    address allowedReceiver;   // Who can claim (0x0 = anyone)
    address tokenAddress;      // Token to transfer (0x0 = ETH)
    uint256 amount;            // Amount to transfer
    uint256 expiryTimestamp;   // When claim expires
    bool claimed;              // Has been claimed
    bool cancelled;            // Has been cancelled
}
```

### Claim States

```
Created → [Claimed] OR [Cancelled] OR [Expired+Cancelled]
  ↓
If Claimed: Funds transferred to claimer
If Cancelled: Funds refunded to creator
If Expired: Creator can reclaim funds
```

## User Flows

### Flow 1: Create and Claim (Happy Path)

```
1. Creator connects wallet
   └─> Navigate to /app
   └─> Connect MetaMask

2. Creator fills form
   └─> Amount: 5 ETH
   └─> Token: ETH
   └─> Receiver: (empty = anyone)
   └─> Duration: 7 days

3. Creator submits
   └─> Sign transaction (fee: ~0.001-0.01 ETH)
   └─> Hardhat sends createClaimETH() transaction
   └─> Contract locks 5 ETH + emits ClaimCreated event
   └─> Claim ID = 0 (or next counter)

4. Creator gets link
   └─> https://relix.vercel.app/claim/0
   └─> Creator shares with recipient

5. Recipient opens link
   └─> Visit /claim/0
   └─> See claim details (5 ETH, expiry in 7 days)

6. Recipient connects wallet
   └─> Click "Claim Funds"
   └─> Sign transaction
   └─> Contract executes claim(0)

7. Contract processes claim
   └─> Verify eligibility (no receiver restriction)
   └─> Verify not expired (timestamp < now)
   └─> Verify not already claimed
   └─> Mark claimed = true
   └─> Transfer 5 ETH to recipient
   └─> Emit ClaimClaimed event

8. Recipient receives funds
   └─> 5 ETH arrives in wallet
   └─> Claim page shows "✓ Claimed"
```

### Flow 2: Restricted Recipient

```
1. Creator enters receiver address: 0xAAA...
   └─> Only 0xAAA... can claim

2. Recipient 0xBBB... tries to claim
   └─> Contract reverts with error: NotEligible
   └─> Recipient sees error message

3. Correct recipient 0xAAA... claims
   └─> Eligibility check passes
   └─> Claim succeeds ✓
```

### Flow 3: Expired Claim Recovery

```
1. Creator creates claim with 7-day expiry
2. 7 days pass
3. Recipient (if any) can no longer claim
4. Creator can call cancelExpired()
   └─> Verify elapsed > expiry timestamp
   └─> Mark cancelled = true
   └─> Refund creator immediately
   └─> Creator sees funds back in wallet
```

### Flow 4: Early Cancellation

```
1. Creator regrets and wants funds back
2. Creator calls cancelClaim()
   └─> Works even before expiry
   └─> Works if claim not yet claimed
   └─> Refund sent immediately
3. Recipient can no longer claim
```

## Frontend Architecture

### Pages Structure

```
app/
├── page.tsx           → Landing / Hero
├── app/page.tsx       → Create claim form
├── claim/[id]/page.tsx → View & claim
└── history/page.tsx   → User's claims
```

### Component Hierarchy

```
<Providers> (Wagmi + RainbowKit)
└─ <Layout> (Navigation + Footer)
   ├─ <Hero> (Landing page)
   ├─ <CreateClaimForm> (Form inputs)
   ├─ <ClaimDetails> (Read-only view)
   ├─ <ClaimSuccess> (After creation)
   └─ <ExpiryCountdown> (Timer)
```

### Custom Hooks

```typescript
// Contract interactions
useRelixContract()          // Get contract address
useCreateClaimETH()         // Create ETH claim
useCreateClaimERC20()       // Create ERC20 claim
useClaimFunds()            // Call claim()
useCancelClaim()           // Cancel claim

// On-chain data
useContractEvents()        // Listen to events
```

## Smart Contract Functions

### Write Functions (state-changing)

```solidity
// Create claim with ETH
createClaimETH(receiver: address, expiryDuration: uint256)
  ↓ Payable function
  ↓ Stores claim in mapping
  ↓ Emits ClaimCreated event
  └─ Returns claimId

// Create claim with ERC20
createClaimERC20(token, amount, receiver, expiryDuration)
  ↓ Transfers ERC20 to contract
  ↓ Stores claim in mapping
  ↓ Emits ClaimCreated event
  └─ Returns claimId

// Claim funds
claim(claimId: uint256)
  ↓ Verifies eligibility
  ↓ Checks expiry
  ↓ Transfers funds to sender
  ↓ Marks claimed = true
  ↓ Emits ClaimClaimed event

// Cancel anytime
cancelClaim(claimId: uint256)
  ↓ Verifies caller is creator
  ↓ Refunds creator immediately
  ↓ Marks cancelled = true

// Recover after expiry
cancelExpired(claimId: uint256)
  ↓ Verifies caller is creator
  ↓ Verifies expired
  ↓ Refunds creator immediately
```

### Read Functions (view-only)

```solidity
// Get full claim details
getClaim(claimId: uint256) → Claim struct

// Check if claimable
isClaimValid(claimId: uint256) → bool
  └─ Not claimed AND not cancelled AND not expired

// Check if expired
isClaimExpired(claimId: uint256) → bool
```

## Event Indexing

### Events Emitted

```solidity
// When claim created
event ClaimCreated(
    claimId, creator, receiver, token, amount, expiryTimestamp
);

// When funds claimed
event ClaimClaimed(
    claimId, claimer, token, amount
);

// When cancelled
event ClaimCancelled(
    claimId, creator, amount, token
);
```

### Frontend Event Listening

```typescript
// In useContractEvents():
const createdFilter = contract.filters.ClaimCreated();
const events = await contract.queryFilter(createdFilter);

// Subscribe to incoming events (optional)
contract.on('ClaimClaimed', (claimId, claimer) => {
  // Refresh UI when someone claims
});
```

## Security Model

### Protection Mechanisms

```solidity
// 1. Reentrancy guard
function claim() nonReentrant { ... }
  └─ Prevents re-entering during execution

// 2. Checks before state change
if (already_claimed) revert ClaimAlreadyClaimed();
// ... more checks ...

// 3. State change
claim.claimed = true;

// 4. External call last
transfer(funds);
  └─ Follows checks-effects-interactions pattern
```

### Access Control

```
Only Creator:
  ├─ cancelClaim()      (anytime)
  └─ cancelExpired()    (after expiry)

Only Receiver (if specified):
  └─ claim()           (before expiry)

Anyone (if no receiver):
  └─ claim()           (before expiry)
```

## Error Handling

### Custom Errors (Gas Efficient)

```solidity
error InvalidAmount();           // Amount is zero
error InvalidExpiry();           // Expiry is zero/passed
error ClaimNotFound();           // Claim doesn't exist
error ClaimAlreadyClaimed();     // Already processed
error ClaimAlreadyCancelled();   // Already cancelled
error ClaimNotExpired();         // Too early to cancel
error NotCreator();              // Caller isn't creator
error NotEligible();             // Receiver mismatch
error TransferFailed();          // ETH or ERC20 transfer failed
error InsufficientBalance();     // Not enough tokens
```

### Frontend Error Handling

```typescript
try {
  const tx = await contract.claim(claimId);
  await tx.wait();
  // Success - update UI
} catch (error) {
  if (error.reason === 'ClaimAlreadyClaimed') {
    showError('This claim was already claimed');
  } else if (error.reason === 'NotEligible') {
    showError('You cannot claim this link');
  } else {
    showError('Transaction failed: ' + error.message);
  }
}
```

## Deployment Targets

### Sepolia Testnet (Current)
- Chain ID: 11155111
- Gas Limit: ~21,000 (ETH transfer)
- Gas Price: ~1-2 gwei (very cheap)
- Block Time: ~12 seconds
- Confirmation: ~1-2 blocks (~15-30 seconds)

### Future: Mainnet
- Chain ID: 1
- Gas Limit: ~21,000
- Gas Price: ~20-200 gwei (varies)
- Block Time: ~12 seconds
- Confirmation: Multiple blocks for finality

## Performance Considerations

### Contract Gas Usage

```
createClaimETH()        ~120,000 gas
createClaimERC20()      ~180,000 gas (includes token transfer)
claim()                 ~80,000 gas
cancelClaim()           ~70,000 gas
```

### Frontend Optimizations

- Pages use `'use client'` for client components
- Components memoized with React.memo
- Animations handled by Framer Motion GPU
- Events queried only when needed

## Testing Strategy

### Unit Tests (Hardhat)

```typescript
describe('RelixEscrow', () => {
  // ETH claim tests
  // ERC20 claim tests
  // Expiry tests
  // Cancellation tests
  // Access control tests
  // Edge cases
})
```

### Integration Testing

```
1. Deploy contracts to local network
2. Create claims with various configs
3. Test different user scenarios
4. Verify event emissions
5. Check state transitions
```

### Frontend Testing

Manual flows:
1. Connect wallet → Create claim → Share → Claim
2. Receiver restrictions
3. Expiry countdown
4. Network switching
5. Error states

---

For deployment instructions, see [DEPLOYMENT.md](./DEPLOYMENT.md)
For user guide, see [README.md](./README.md)

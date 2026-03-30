# Relix - Complete File Manifest

## Root Files

### Configuration & Metadata
- **`package.json`** - Root dependencies (Hardhat, ethers, OpenZeppelin, TypeScript)
- **`hardhat.config.ts`** - Hardhat configuration for Sepolia network
- **`tsconfig.json`** - TypeScript configuration for contracts & scripts
- **`.env.example`** - Template for environment variables (copy to `.env`)
- **`.gitignore`** - Git ignore patterns (node_modules, .env, build artifacts)

### Documentation
- **`README.md`** - Complete project documentation (240 lines)
- **`QUICKSTART.md`** - Quick reference guide for getting started
- **`DEPLOYMENT.md`** - Detailed deployment instructions to Sepolia
- **`ARCHITECTURE.md`** - Technical architecture and design decisions

### Type Definitions
- **`types.d.ts`** - TypeScript type definitions for Hardhat
- **`hardhat.d.ts`** - Hardhat TypeScript declarations

---

## Smart Contracts (`contracts/`)

### Main Contract
- **`RelixEscrow.sol`** (372 lines)
  - Core escrow protocol
  - Functions: `createClaimETH()`, `createClaimERC20()`, `claim()`, `cancelClaim()`, `cancelExpired()`
  - Security: ReentrancyGuard, SafeERC20, custom errors
  - Events: `ClaimCreated`, `ClaimClaimed`, `ClaimCancelled`
  - State: claims mapping, claimCounter

### Mock Token (for testing)
- **`mocks/MockUSDC.sol`** (23 lines)
  - ERC20 token with 6 decimals
  - Functions: `mint()`, `burn()`, standard ERC20
  - Purpose: Test ERC20 claims without real USDC

---

## Deployment Scripts (`scripts/`)

- **`deploy.ts`** (94 lines)
  - Deploys RelixEscrow and MockUSDC
  - Saves deployment info to `deployment.json`
  - Exports ABIs to frontend
  - Outputs contract addresses for env config

---

## Tests (`test/`)

- **`RelixEscrow.test.ts`** (185 lines)
  - 10+ unit tests covering:
    - ETH claims creation and claiming
    - ERC20 claims and transfers
    - Receiver restrictions
    - Expiry and cancellation
    - Edge cases and error conditions
  - Uses Chai assertions and Hardhat test network

---

## Frontend (`frontend/`)

### Pages (Next.js 14 App Router)

- **`app/layout.tsx`** - Root layout with Providers wrapper
- **`app/page.tsx`** - Landing page with Hero component
- **`app/app/page.tsx`** - Create claim form page
- **`app/claim/[id]/page.tsx`** - Dynamic route for claim details
- **`app/history/page.tsx`** - User claim history page

### Components (`components/`)

- **`Providers.tsx`** (20 lines)
  - WagmiProvider setup with RainbowKit
  - WalletConnect button component
  - Wraps entire app

- **`Hero.tsx`** (120 lines)
  - Landing page hero section
  - Feature cards (Non-Custodial, Shareable Links, Recovery)
  - "How it works" section
  - CTA buttons to create/learn

- **`CreateClaimForm.tsx`** (85 lines)
  - Form with inputs: amount, token, receiver, expiry
  - Token selector (ETH + mUSDC)
  - Expiry duration dropdown
  - Submit button with loading state

- **`ClaimDetails.tsx`** (90 lines)
  - Display claim information
  - Amount, token, creator, status
  - Copy to clipboard for claim ID
  - Claim/status buttons

- **`ClaimSuccess.tsx`** (75 lines)
  - Success screen after claim creation
  - Shows claim ID and shareable link
  - Copy link button
  - Option to go back to home

- **`ExpiryCountdown.tsx`** (60 lines)
  - Real-time countdown timer
  - Shows days/hours/minutes/seconds
  - Changes color when expired
  - Updates every second

### Hooks (`hooks/`)

- **`useRelixContract.ts`** - Contract address and read functions
- **`useCreateClaim.ts`** - Form submission and claim creation logic
- **`useContractEvents.ts`** - Event listening and indexing

### Configuration (`lib/`)

- **`config.ts`** (28 lines)
  - Network config (Sepolia chain ID, RPC)
  - Contract addresses from env
  - Token definitions (ETH, mUSDC)
  - Claim durations (1h, 1d, 7d, 30d, 90d)
  - UI constants (animation duration, toast duration)

- **`wagmi.ts`** (12 lines)
  - Wagmi config setup
  - Viem + Sepolia network
  - RPC transport configuration

- **`utils.ts`** (70 lines)
  - Utility functions:
    - `formatAddress()` - Shorten addresses
    - `formatTokenAmount()` - Format wei to readable
    - `convertToWei()` - Convert string to bigint
    - `isValidEthereumAddress()` - Address validation
    - `getExplorerUrl()` - Sepolia Explorer links
    - `copyToClipboard()` - Clipboard utility
    - `generateClaimUrl()` - Generate shareable links

- **`notifications.ts`** (20 lines)
  - Toast/notification system utilities
  - Notification types and store
  - Ready for react-hot-toast integration

- **`index.ts`** - Re-exports ABI files

- **`abis/`** - Contains contract ABIs (generated during deploy)
  - `RelixEscrow.json` - RelixEscrow ABI
  - `MockUSDC.json` - MockUSDC ABI

### Styling (`styles/`)

- **`globals.css`** (150+ lines)
  - TailwindCSS globals setup  
  - Custom components (glass, btn-primary, input-field, card, badge)
  - Utility classes (gradient-text, blur-glass, animate-shimmer)
  - Color variables and animations

### Configuration Files

- **`package.json`** - Frontend dependencies:
  - React 18, Next.js 14
  - Wagmi, Viem, RainbowKit
  - TailwindCSS, PostCSS, Autoprefixer
  - Framer Motion, lucide-react, qrcode.react
  - TypeScript, @types packages

- **`tailwind.config.ts`** - TailwindCSS configuration:
  - Custom colors (dark fintech palette)
  - Gradients (primary, accent)
  - Animations (pulse, shimmer)
  - Custom components injected

- **`tsconfig.json`** - TypeScript config:
  - ES2020 target
  - Strict mode enabled
  - Path alias `@/*` pointing to root

- **`next.config.js`** - Next.js config:
  - React strict mode
  - Image optimization disabled (for static export)
  - Webpack fallbacks for Web3 libs

- **`postcss.config.js`** - PostCSS plugins for TailwindCSS

- **`.env.example`** - Frontend env template
- **`.env.local.example`** - Alternate local env template
- **`jsconfig.json`** - Path alias config for imports

---

## File Statistics

### Smart Contracts
- **RelixEscrow.sol**: 372 lines
- **MockUSDC.sol**: 23 lines
- **Total contracts**: 395 lines

### Tests
- **RelixEscrow.test.ts**: 185 lines
- **10+ test cases** covering all functions

### Scripts
- **deploy.ts**: 94 lines
- Exports ABIs and deployment info

### Frontend Pages
- **4 pages**: Landing, Create, Claim, History
- ~250 lines of page code

### Frontend Components
- **6 components**: Hero, Form, Details, Success, Countdown, Providers
- ~500 lines of component code

### Frontend Configuration & Utils
- **Config files**: 12 files
- **Utilities**: 70+ lines of helpers
- **Styles**: 150+ lines of TailwindCSS

### Documentation
- **README.md**: 240+ lines
- **DEPLOYMENT.md**: 350+ lines
- **ARCHITECTURE.md**: 400+ lines
- **QUICKSTART.md**: 300+ lines
- **Total docs**: 1,300+ lines

## Total Project Size
- **Smart Contracts**: 395 lines
- **Tests**: 185+ lines
- **Deployment Scripts**: 94 lines
- **Frontend Code**: 750+ lines (components, hooks, pages)
- **Frontend Config**: 300+ lines
- **Documentation**: 1,300+ lines
- **Total**: ~3,000+ lines of well-documented code

---

## Key Files for Each Task

### If you want to...

**Understand the protocol**: Read `contracts/RelixEscrow.sol`  
**Deploy to Sepolia**: Run `npm run deploy:sepolia` (uses `scripts/deploy.ts`)  
**Test contracts**: Run `npm run test` (uses `test/RelixEscrow.test.ts`)  
**Start frontend dev**: `npm run dev` in `frontend/` (uses `app/page.tsx`)  
**Add new page**: Create in `frontend/app/`  
**Add new component**: Create in `frontend/components/`  
**Call contract**: Use hooks in `frontend/hooks/`  
**Update styles**: Edit `frontend/styles/globals.css`  
**Change network**: Edit `frontend/lib/wagmi.ts`  
**Update config**: Edit `frontend/lib/config.ts`  

---

## Import Paths (Configured in tsconfig.json)

```typescript
// Frontend uses @ path alias
import { Hero } from '@/components/Hero';
import { useCreateClaim } from '@/hooks/useCreateClaim';
import { RELIX_ADDRESS } from '@/lib/config';
import { formatAddress } from '@/lib/utils';
```

## Deployment Flow

```
code → npm run compile → npm run test → npm run deploy:sepolia
                                              ↓
                                        RelixEscrow deployed
                                        MockUSDC deployed
                                        Addresses output
                                              ↓
                                        Copy to frontend .env.local
                                              ↓
                                        cd frontend && npm run dev
                                              ↓
                                        http://localhost:3000 ✅
```

---

## Git Repository Structure (Recommended)

```
relix/ (main repo root)
├── .git/
├── contracts/
├── scripts/
├── test/
├── frontend/
├── All config files (package.json, hardhat.config.ts, etc.)
└── Documentation (README.md, DEPLOYMENT.md, etc.)
```

### .gitignore Covers

- `node_modules/`
- `.env` (secrets)
- `frontend/.next/` (build output)
- `artifacts/` (compiled contracts)
- `cache/` (Hardhat cache)
- `.DS_Store` (Mac)
- `.vscode/` (IDE)

---

## Next: What to Do

1. **Read**: Start with `QUICKSTART.md`
2. **Deploy**: Follow `DEPLOYMENT.md`
3. **Test**: Run `npm run test`
4. **Develop**: Edit frontend in `frontend/app/`
5. **Reference**: Check `ARCHITECTURE.md` for technical details

Good luck with your buildathon! 🚀

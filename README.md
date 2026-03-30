# Relix MVP - Programmable Payout Infrastructure

A production-ready Web3 dApp for creating non-custodial claim links backed by smart-contract escrow.

**Transform crypto transfers from "send and pray" → programmable payouts with recovery.**

## 🚀 Features

- ✅ **Non-Custodial**: Funds locked in smart contract escrow
- ✅ **Shareable Links**: Generate secure claim links to share with recipients
- ✅ **Recovery Control**: Reclaim funds after expiry or cancel anytime
- ✅ **Multi-Token Support**: ETH + ERC20 (Mock USDC for testing)
- ✅ **Zero Backend**: On-chain events as source of truth
- ✅ **Production Ready**: Deployed on Ethereum Sepolia Testnet

## 📋 Tech Stack

### Smart Contracts
- **Solidity** ^0.8.19
- **Hardhat** for development & deployment
- **OpenZeppelin** contracts (ReentrancyGuard, SafeERC20)
- **Ethereum Sepolia** testnet

### Frontend
- **Next.js 14** (App Router)
- **TypeScript** for type safety
- **TailwindCSS** for styling
- **Wagmi + Viem** for Web3 integration
- **RainbowKit** for wallet connection
- **Framer Motion** for animations

## 🏗️ Project Structure

```relix/
├── contracts/
│   ├── RelixEscrow.sol           # Main escrow contract
│   └── mocks/
│       └── MockUSDC.sol          # ERC20 test token
├── scripts/
│   └── deploy.ts                 # Deployment script
├── test/
│   └── RelixEscrow.test.ts       # Contract tests
├── frontend/
│   ├── app/                      # Next.js pages
│   │   ├── page.tsx              # Landing page
│   │   ├── app/page.tsx          # Create claim page
│   │   ├── claim/[id]/page.tsx   # Claim details page
│   │   └── history/page.tsx      # Claim history page
│   ├── components/               # React components
│   ├── hooks/                    # Custom React hooks
│   ├── lib/                      # Utilities & config
│   └── styles/                   # TailwindCSS styles
├── hardhat.config.ts
├── package.json
└── README.md
```

## 💡 Smart Contract Spec

### RelixEscrow Contract

#### Core Functions

- **`createClaimETH(receiver, expiryDuration)`** - Create ETH claim
- **`createClaimERC20(token, amount, receiver, expiryDuration)`** - Create ERC20 claim
- **`claim(claimId)`** - Claim funds from escrow
- **`cancelClaim(claimId)`** - Cancel claim and get refund (anytime)
- **`cancelExpired(claimId)`** - Reclaim funds after expiry

#### View Functions

- **`getClaim(claimId)`** - Get claim details
- **`isClaimValid(claimId)`** - Check if claim can be claimed
- **`isClaimExpired(claimId)`** - Check if claim has expired

#### Security

- ReentrancyGuard for protection
- SafeERC20 for token transfers
- Custom errors for gas optimization
- Checks-effects-interactions pattern
- Events for indexing

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- MetaMask or WalletConnect wallet

### 1. Setup & Deployment

```bash
# Clone and install
cd relix
npm install

# Create .env file
cp .env.example .env

# Fill in your Alchemy Sepolia RPC URL and private key
nano .env

# Compile contracts
npm run compile

# Run tests
npm run test

# Deploy to Sepolia
npm run deploy:sepolia
```

### 2. Update Frontend Config

After deployment, copy contract addresses to frontend:

```bash
# Edit frontend/.env.local
NEXT_PUBLIC_RELIX_ADDRESS=0x... # From deployment
NEXT_PUBLIC_MOCK_USDC_ADDRESS=0x... # From deployment
```

### 3. Run Frontend

```bash
cd frontend
npm install
npm run dev
```

Visit `http://localhost:3000`

## 📖 How It Works

### User Flow

1. **Creator connects wallet** → lands on `/app`
2. **Fills form**: amount, token, optional receiver, expiry
3. **Submits transaction** → funds locked in escrow
4. **Gets shareable link** → e.g., `/claim/{claimId}`
5. **Shares with recipient** → via link/QR/email
6. **Recipient opens link** → sees claim details
7. **Clicks "Claim Funds"** → wallet prompt → funds transferred
8. **Creator can recover** → after expiry or anytime via cancel

### Contract Events

- `ClaimCreated` - New claim created
- `ClaimClaimed` - Funds claimed by recipient
- `ClaimCancelled` - Claim cancelled by creator
- `ClaimExpired` - Claim expired message

## 🔐 Security Highlights

```solidity
// Protected against reentrancy
nonReentrant modifier

// Safe token transfers
SafeERC20 for ERC20 tokens

// Check-effects-interactions pattern
claim.claimed = true;  // State change first
transfer(funds);        // External call last

// Custom errors for efficiency
error NotEligible();
error ClaimAlreadyClaimed();
```

## 📊 Environment Setup

### Sepolia Testnet Info

- **Chain ID**: 11155111
- **Explorer**: https://sepolia.etherscan.io
- **Faucet**: https://sepoliafaucet.com

### Get Test ETH

1. Visit https://sepoliafaucet.com
2. Enter your wallet address
3. Claim 0.5 ETH per day

### Get Test USDC

After deployment, use the `MockUSDC` contract:

```bash
# Mint test tokens to your address
npx hardhat console --network sepolia
# await mockUSDC.mint(yourAddress, ethers.parseUnits("1000", 6))
```

## 🎨 UI/UX

### Design System

- **Dark fintech aesthetic** matching Selnex inspiration
- **Glassmorphism cards** with blur effects
- **Gradient backgrounds** (primary: cyan, accent: magenta)
- **Smooth animations** with Framer Motion
- **Responsive design** (mobile-first)

### Pages

1. **Landing (/)** - Product overview & CTA
2. **Create (/app)** - Form to create claims
3. **Claim (/claim/[id])** - Recipient claim interface
4. **History (/history)** - User's claim history

## 📱 Deployment

### Frontend Deployment (Vercel)

```bash
cd frontend
npm install
npm run build

# Deploy to Vercel
vercel deploy
```

### Smart Contract Deployment

```bash
# Already included in scripts/deploy.ts
npm run deploy:sepolia

# Output includes:
# - RelixEscrow address
# - MockUSDC address
# - Deployment block
# - ABIs for frontend
```

Update `.env.local` with deployed addresses and redeploy frontend.

## 🧪 Testing

```bash
# Run all tests
npm run test

# Watch mode
npm run test:watch

# Run local network
npm run node

# In another terminal
npm run deploy:sepolia
```

## 📝 Example Transactions

### Create Claim (ETH)

```typescript
const tx = await relixEscrow.createClaimETH(
  "0x742d...", // optional receiver
  7 * 24 * 60 * 60, // 7 days
  { value: ethers.parseEther("5.0") }
);
```

### Create Claim (USDC)

```typescript
await usdc.approve(relixEscrow, ethers.parseUnits("100", 6));

const tx = await relixEscrow.createClaimERC20(
  usdcAddress,
  ethers.parseUnits("100", 6),
  address(0), // anyone can claim
  7 * 24 * 60 * 60
);
```

### Claim Funds

```typescript
const tx = await relixEscrow.claim(claimId);
```

## 🐛 Troubleshooting

### "Network mismatch" error
- Check MetaMask is on Sepolia
- Use RainbowKit network switcher

### "Insufficient balance" error
- Get test ETH from faucet
- Ensure approval for ERC20 transfers

### Contract not found at address
- Redeploy with correct RPC
- Check deployed address in `deployment.json`

## 📞 Support

For issues or questions:
1. Check contract ABI in `frontend/lib/abis/`
2. Review test suite in `test/`
3. Check Sepolia explorer logs

## 📄 License

MIT

## 🏆 Buildathon Checklist

- ✅ Working smart contracts deployed on Sepolia
- ✅ Real on-chain interactions (ETH + ERC20)
- ✅ Production-ready Next.js frontend
- ✅ Secure non-custodial escrow
- ✅ End-to-end user flow
- ✅ Responsive design with premium UX
- ✅ Clear use case (programmable payouts)
- ✅ Deployment scripts and documentation

## 🎯 Next Steps for Production

1. **Mainnet Deployment** - Deploy to Ethereum mainnet
2. **Frontend Analytics** - Track usage metrics
3. **IPFS Integration** - Store metadata on IPFS
4. **Token Support** - Add more ERC20 tokens
5. **QR Codes** - Generate QR codes for claims
6. **Email Integration** - Send claim links via email
7. **Mobile App** - React Native companion app
8. **Governance** - DAO for platform decisions

---

**Built forWeb3 Buildathon** • Programmable Payout Infrastructure • Non-Custodial Escrow

# Relix Project - Quick Start Guide

## ✨ What is Relix?

Relix is a **non-custodial claim-link protocol** for Web3. Instead of sending crypto directly:
- Track users create a **claim link** backed by smart-contract escrow
- Recipients **open the link** and claim funds in **one click**
- Creator can **recover funds** after expiry or cancel anytime

**Transform "send and pray" → programmable payouts with recovery**

## 📁 Project Structure

```
relix/
├── contracts/                      # 🔗 Smart Contracts
│   ├── RelixEscrow.sol            # Main escrow contract (300 LOC)
│   └── mocks/MockUSDC.sol         # Test ERC20 token
├── scripts/                        # 📜 Deployment & Setup
│   └── deploy.ts                  # Deploy to Sepolia in 1 command
├── test/                          # ✅ Unit Tests
│   └── RelixEscrow.test.ts        # Full test coverage
├── frontend/                       # 🎨 Next.js Frontend
│   ├── app/
│   │   ├── page.tsx               # 📍 Landing page
│   │   ├── app/page.tsx           # ➕ Create claim form
│   │   ├── claim/[id]/page.tsx    # 📄 Claim details
│   │   └── history/page.tsx       # 📋 View all claims
│   ├── components/                # 🧩 React components
│   │   ├── Hero.tsx               # Landing hero
│   │   ├── CreateClaimForm.tsx    # Form inputs
│   │   ├── ClaimDetails.tsx       # Claim display
│   │   ├── ClaimSuccess.tsx       # Success screen
│   │   ├── ExpiryCountdown.tsx    # Expiry timer
│   │   └── Providers.tsx          # Web3 setup
│   ├── hooks/                     # 🪝 Custom hooks
│   │   ├── useRelixContract.ts    # Contract interactions
│   │   ├── useCreateClaim.ts      # Create logic
│   │   └── useContractEvents.ts   # Event subscriptions
│   ├── lib/                       # 🛠️ Utilities
│   │   ├── config.ts              # Configuration
│   │   ├── utils.ts               # Helper functions
│   │   ├── wagmi.ts               # Web3 config
│   │   └── abis/                  # Contract ABIs
│   ├── styles/globals.css         # 🎨 TailwindCSS
│   ├── tailwind.config.ts         # Tailwind config
│   ├── tsconfig.json              # TypeScript config
│   ├── next.config.js             # Next.js config
│   └── package.json               # Frontend deps
├── hardhat.config.ts              # 🏗️ Hardhat config
├── package.json                   # Root deps
├── README.md                       # 📖 Full documentation
├── DEPLOYMENT.md                  # 🚀 Deploy guide
├── ARCHITECTURE.md                # 🧠 Technical deep-dive
├── .env.example                   # 🔐 Env template
└── .gitignore                     # Git config
```

## 🚀 Deployment in 4 Steps

### 1. Setup

```bash
cd relix
npm install
cp .env.example .env
# Edit .env - fill in PRIVATE_KEY and SEPOLIA_RPC_URL
```

Get testnet ETH: https://sepoliafaucet.com

### 2. Compile

```bash
npm run compile
# Should show: ✓ Compiled successfully
```

### 3. Deploy

```bash
npm run deploy:sepolia
# Output:
# ✅ RelixEscrow deployed to: 0x...
# ✅ MockUSDC deployed to: 0x...
```

### 4. Frontend Setup

```bash
cd frontend
cp .env.example .env.local

# Edit .env.local - fill in:
# - NEXT_PUBLIC_RPC_URL
# - NEXT_PUBLIC_RELIX_ADDRESS (from deploy output)
# - NEXT_PUBLIC_MOCK_USDC_ADDRESS (from deploy output)

npm install
npm run dev
# Open http://localhost:3000
```

## 🧪 Testing

```bash
# Run all tests
npm run test

# Expected output:
# RelixEscrow
#   ✓ Should create an ETH claim
#   ✓ Should allow claiming ETH
#   ✓ Should restrict claiming to allowed receiver
#   ... (10+ tests)
```

## 📊 Smart Contract Features

### RelixEscrow.sol (~300 lines)

```solidity
// Create a claim
createClaimETH(receiver, expiryDuration)           // With ETH
createClaimERC20(token, amount, receiver, expiry)  // With ERC20

// Claim funds
claim(claimId)                                 // Execute claim

// Recover funds
cancelClaim(claimId)                          // Anytime
cancelExpired(claimId)                        // After expiry

// View info
getClaim(claimId)                             // Get details
isClaimValid(claimId)                         // Checkable?
isClaimExpired(claimId)                       // Expired?
```

### Security
✅ ReentrancyGuard  
✅ SafeERC20  
✅ Checks-effects-interactions  
✅ Custom errors  
✅ Events for indexing

## 🎨 Frontend Features

### Pages

| Page | Route | Purpose |
|------|-------|---------|
| Landing | `/` | Product overview + CTA |
| Create | `/app` | Form to create claims |
| Claim | `/claim/[id]` | Recipient view |
| History | `/history` | User's claims |

### Tech Stack
- **Framework**: Next.js 14 (App Router)
- **Styling**: TailwindCSS + Framer Motion
- **Web3**: Wagmi + Viem + RainbowKit
- **Language**: TypeScript
- **Design**: Glassmorphism, dark fintech aesthetic

## 💡 User Flows

### Create & Claim (Happy Path)

```
1. Creator → Connect wallet
2. Creator → Fill form (amount, token, receiver, expiry)
3. Creator → Submit → Sign transaction
4. Contract → Lock funds in escrow
5. Creator → Gets shareable link ✓
6. Recipient → Opens link
7. Recipient → Clicks "Claim"
8. Contract → Verify & transfer ✓
9. Recipient → Funds received ✓
```

### Recover After Expiry

```
1. Claim expires
2. Creator → Call cancelExpired()
3. Contract → Refund creator ✓
```

## 🔗 Network Info

**Sepolia Testnet**
- Chain ID: `11155111`
- Explorer: https://sepolia.etherscan.io
- Faucet: https://sepoliafaucet.com
- RPC: https://eth-sepolia.g.alchemy.com/v2/demo

## 📱 Deployment Checklist

- [ ] Contracts compile without errors
- [ ] Tests pass (all 10+)
- [ ] Deployment to Sepolia succeeds
- [ ] Contract addresses in `.env.local`
- [ ] Frontend builds without errors
- [ ] Frontend runs on `localhost:3000`
- [ ] Wallet connects (MetaMask/RainbowKit)
- [ ] Can create a claim
- [ ] Can share claim link
- [ ] Can claim funds from link
- [ ] Verified on Sepolia Explorer

## 🎯 Common Commands

```bash
# Root (Contracts)
npm install                # Install deps
npm run compile           # Compile contracts
npm run test             # Run tests
npm run deploy:sepolia    # Deploy to Sepolia
npm run node             # Run local node

# Frontend
cd frontend
npm install              # Install deps
npm run dev             # Dev server on :3000
npm run build           # Build for production
npm run start           # Start prod server
```

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| "Insufficient balance" | Get test ETH from faucet |
| Contract address not found | Check NEXT_PUBLIC_RELIX_ADDRESS |
| Wallet won't connect | Make sure MetaMask is on Sepolia |
| Transactions hanging | Network might be slow, wait 1-2 min |
| Claim fails with "NotEligible" | Wallet doesn't match receiver address |

## 📖 Documentation

- **[README.md](./README.md)** - Full feature overview
- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Step-by-step deploy guide
- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - Technical deep-dive

## 🏆 For Buildathon Judges

**Share these links:**
- 🌐 **Frontend**: https://your-vercel-url.vercel.app
- 📝 **Contract**: https://sepolia.etherscan.io/address/0x...
- 💾 **Source**: https://github.com/your-repo
- 🎬 **Demo Video**: https://youtube.com/... (optional)

**Demonstrate:**
1. Create a claim with test ETH
2. Share the claim link
3. Switch to different wallet
4. Open link and claim funds
5. Show transaction on explorer

## 🚀 Next Steps

1. **Deploy to Sepolia** - Follow deployment guide
2. **Test end-to-end** - Create and claim
3. **Iterate UI** - Based on feedback
4. **Add features** - QR codes, email, etc.
5. **Deploy to Mainnet** - When ready

---

**Need Help?**
- Check [DEPLOYMENT.md](./DEPLOYMENT.md) for setup issues
- Review [ARCHITECTURE.md](./ARCHITECTURE.md) for technical details
- Read contract tests for usage examples
- Check Hardhat & Next.js docs

**Built for Web3 Buildathon**  
Transform crypto transfers into programmable payouts with recovery.

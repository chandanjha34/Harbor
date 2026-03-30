# Relix - Command Reference & Setup Scripts

## One-Time Setup

### Prerequisites
- Node.js 18+ installed
- `npm` or `yarn`
- A web3 wallet (MetaMask, etc.)

### Get Test ETH (5 minutes)

```bash
# 1. Visit Sepolia Faucet
https://sepoliafaucet.com

# 2. Enter your Ethereum address
0xYourWalletAddress

# 3. Claim 0.5 ETH (appears in 1-2 minutes)
```

---

## Smart Contracts Setup & Deployment

### Install Dependencies

```bash
# Navigate to project root
cd /path/to/relix

# Install all dependencies
npm install

# Output should show:
# ✓ added X packages
```

### Environment Setup

```bash
# Copy environment template
cp .env.example .env

# Edit .env file
nano .env
# or open in your editor

# Fill in these values:
# PRIVATE_KEY=0x... (your 64-char hex private key)
# SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY
```

**Get Alchemy RPC URL (free):**
```bash
# 1. Visit: https://www.alchemy.com/
# 2. Sign up (free tier)
# 3. Create an app (Sepolia network)
# 4. Copy HTTPS URL → paste into .env
```

### Compile Smart Contracts

```bash
npm run compile

# Expected output:
# ✓ Compiled successfully
# Compiled 2 Solidity files successfully

# Files generated in artifacts/:
# - artifacts/contracts/RelixEscrow.sol/RelixEscrow.json
# - artifacts/contracts/mocks/MockUSDC.sol/MockUSDC.json
```

### Run Tests (Optional but Recommended)

```bash
npm run test

# Expected output:
# RelixEscrow
#   ETH Claims
#     ✓ Should create an ETH claim
#     ✓ Should allow claiming ETH
#     ✓ Should restrict claiming to allowed receiver
#   ERC20 Claims
#     ✓ Should create an ERC20 claim
#     ✓ Should allow claiming ERC20 tokens
#   Expiry and Cancellation
#     ✓ Should not allow claiming after expiry
#     ✓ Should allow creator to cancel expired claim
#     ✓ Should allow creator to cancel claim before expiry
#   View functions
#     ✓ Should correctly report claim validity
#
# 10 passing (X ms)
```

### Deploy to Sepolia Testnet

```bash
npm run deploy:sepolia

# This command:
# 1. Connects to Sepolia via Alchemy RPC
# 2. Deploys RelixEscrow contract
# 3. Deploys MockUSDC contract
# 4. Saves deployment.json with contract addresses
# 5. Exports ABIs to frontend/lib/abis/

# Expected output:
# 🚀 Deploying Relix contracts to Sepolia...
# 📍 Deploying from account: 0x...
# 💰 Account balance: X.XXX ETH
# 
# 📝 Deploying RelixEscrow...
# ✅ RelixEscrow deployed to: 0x123...
# 
# 📝 Deploying MockUSDC...
# ✅ MockUSDC deployed to: 0x456...
# 
# 📄 Deployment info saved to: ./deployment.json
# 
# ✨ DEPLOYMENT SUMMARY ✨
# ============================================================
# Network: Sepolia (Chain ID: 11155111)
# RelixEscrow: 0x123...
# MockUSDC: 0x456...
# 
# Update your .env.local with:
# NEXT_PUBLIC_RELIX_ADDRESS=0x123...
# NEXT_PUBLIC_MOCK_USDC_ADDRESS=0x456...
# ============================================================
```

**IMPORTANT:** Save the contract addresses! You'll need them next.

---

## Frontend Setup & Development

### Navigate to Frontend

```bash
cd frontend

# Verify location
pwd
# Should show: /path/to/relix/frontend
```

### Install Frontend Dependencies

```bash
npm install

# Output:
# ✓ added X packages
```

### Configure Environment

```bash
# Copy environment template
cp .env.example .env.local

# Edit .env.local
nano .env.local

# Fill in these values:
NEXT_PUBLIC_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY
NEXT_PUBLIC_RELIX_ADDRESS=0x123...  # From deploy output above
NEXT_PUBLIC_MOCK_USDC_ADDRESS=0x456...  # From deploy output above
```

### Run Frontend Development Server

```bash
npm run dev

# Expected output:
# ▲ Next.js 14.0.0
# 
# - Local:        http://localhost:3000
# - Environments: .env.local
# 
# ✓ Ready in X seconds
# ✓ Built in X seconds
```

### Access Frontend

Open in browser: `http://localhost:3000`

You should see:
- Relix logo + "Programmable Payout Infrastructure"
- "Create Claim Now" button
- Feature cards
- "How it works" section

---

## Testing End-to-End Flow

### 1. Connect Wallet

```bash
# In browser at http://localhost:3000

# Click Wallet Connect button (top right)
# Select MetaMask
# Approve connection
# Make sure network is Sepolia (MetaMask will prompt)
```

### 2. Create a Claim

```bash
# Click "Create Claim Now" button
# Fill form:
#   Amount: 0.1
#   Token: ETH
#   Receiver: (leave empty)
#   Duration: 7 days
# Click "Create Claim" button
# Sign transaction in MetaMask
# Wait for confirmation (~15-30 seconds)
```

### 3. Verify Success

You should see:
- "Claim Created Successfully!" message
- Claim ID displayed
- Shareable link: http://localhost:3000/claim/X
- Copy button for link

### 4. Test Claiming Flow

```bash
# Option A: New wallet
# 1. Copy claim link
# 2. Switch wallet in MetaMask (or use different browser)
# 3. Open claim link
# 4. Click "Claim Funds Now"
# 5. Sign transaction
# 6. See "✓ Claimed" message
# 7. Check wallet for funds

# Option B: Same wallet different tab
# 1. Copy claim link
# 2. Open in new tab
# 3. Funds should be claimable
```

### 5. Verify on Sepolia Explorer

```bash
# Visit: https://sepolia.etherscan.io
# Search your wallet address
# You should see:
# - createClaimETH transaction
# - claim transaction
# - ETH transfers
```

---

## Common Commands Reference

### Smart Contracts (Root Directory)

```bash
# Compile
npm run compile

# Tests
npm run test
npm run test:watch

# Deployment
npm run deploy:sepolia

# Local network
npm run node

# Clean build artifacts
rm -rf artifacts cache
```

### Frontend (frontend/ Directory)

```bash
# Development
npm run dev

# Build
npm run build

# Production start
npm run start

# Type checking
npm run type-check
```

---

## Deployment to Vercel (Production)

### Build Frontend for Production

```bash
cd frontend

# Test production build locally
npm run build
npm run start
# Visit http://localhost:3000
```

### Push to GitHub

```bash
# Initialize git (if not done)
git init
git add .
git commit -m "Initial Relix MVP commit"
git remote add origin https://github.com/your-username/relix.git
git push -u origin main
```

### Deploy to Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# From frontend directory
cd frontend
vercel

# Vercel will ask questions:
# - Set as production? (yes)
# - Environment variables? (add from .env.local)
# - Build command? (npm run build)
# - Output directory? (.next)

# After deployment, Vercel gives you a URL:
# ✓ Production: https://your-app.vercel.app
```

---

## Troubleshooting Commands

### Contract Compilation Issues

```bash
# Clean and rebuild
rm -rf artifacts cache
npm run compile

# If it still fails, check:
npm list openzeppelin
# Should show: @openzeppelin/contracts@^5.0.0
```

### Test Failures

```bash
# Run single test file
npm run test -- test/RelixEscrow.test.ts

# Run with different gas settings
npm run test -- --gas-reporter
```

### Frontend Build Issues

```bash
cd frontend

# Clear next cache
rm -rf .next

# Rebuild
npm run build

# Check Node version
node --version
# Should be 18+
```

### Wallet Connection Issues

```bash
# 1. Make sure you're on Sepolia network
# MetaMask → Select Sepolia

# 2. Check RPC is configured
# frontend/.env.local should have NEXT_PUBLIC_RPC_URL

# 3. Restart dev server
# Stop: Ctrl+C
# Restart: npm run dev

# 4. Hard refresh browser
# Ctrl+Shift+R (Windows/Linux)
# Cmd+Shift+R (Mac)
```

### Transaction Reverts

```bash
# Check error message in console
# Common errors:
# - "InsufficientBalance" → Get more test ETH
# - "NotEligible" → Wrong wallet for restricted claim
# - "InvalidExpiry" → Claim already expired
# - "ClaimAlreadyClaimed" → Already claimed

# View transaction on Sepolia:
# https://sepolia.etherscan.io/tx/0x...
```

---

## Quick Command Sequences

### Complete Setup (Copy-Paste)

```bash
# 1. Install contracts dependencies
npm install

# 2. Create and edit .env
cp .env.example .env
# Edit: add PRIVATE_KEY and SEPOLIA_RPC_URL

# 3. Compile and test
npm run compile
npm run test

# 4. Deploy
npm run deploy:sepolia
# SAVE THE CONTRACT ADDRESSES!

# 5. Setup frontend
cd frontend
npm install
cp .env.example .env.local
# Edit: add RPC_URL and contract addresses
npm run dev

# 6. Open browser
# http://localhost:3000
```

### Fast Re-Deploy (If contracts change)

```bash
# From root
npm run compile
npm run deploy:sepolia

# Update frontend .env.local with new addresses
# Restart frontend: Ctrl+C, then npm run dev
```

### Deploy Frontend Only

```bash
cd frontend
npm run build
vercel deploy
```

---

## File Locations Reference

| File | Purpose | Location |
|------|---------|----------|
| Contracts | Smart contract code | `contracts/` |
| Tests | Contract tests | `test/` |
| Deploy script | Deployment automation | `scripts/deploy.ts` |
| ABI exports | Frontend contract ABIs | `frontend/lib/abis/` |
| Environment | Secret keys | `.env` (root), `.env.local` (frontend) |
| Frontend pages | React pages | `frontend/app/` |
| Components | React components | `frontend/components/` |
| Config | Network & contract setup | `frontend/lib/config.ts` |

---

## Useful Links

| Resource | URL |
|----------|-----|
| Sepolia Faucet | https://sepoliafaucet.com |
| Sepolia Explorer | https://sepolia.etherscan.io |
| Alchemy Console | https://www.alchemy.com/ |
| MetaMask | https://metamask.io/ |
| Hardhat Docs | https://hardhat.org/ |
| Next.js Docs | https://nextjs.org/docs |
| Wagmi Docs | https://wagmi.sh/ |
| Viem Docs | https://viem.sh/ |

---

## Expected Timeline

| Step | Time | Command |
|------|------|---------|
| Install deps | 2 min | `npm install` |
| Setup env | 3 min | `nano .env` |
| Get test ETH | 5 min | Visit faucet |
| Compile contracts | 1 min | `npm run compile` |
| Run tests | 2 min | `npm run test` |
| Deploy | 2 min | `npm run deploy:sepolia` |
| Frontend setup | 2 min | `cd frontend && npm install` |
| Setup frontend env | 2 min | `nano .env.local` |
| Start dev server | 1 min | `npm run dev` |
| Test flow | 5 min | Create & claim |
| **Total** | **~25 min** | - |

---

## Next Steps

1. ✅ Run setup commands above
2. ✅ Deploy to Sepolia
3. ✅ Test on localhost:3000
4. ✅ Deploy frontend to Vercel
5. ✅ Submit to buildathon

---

**Need help?** Check the documentation:
- Quick overview: `QUICKSTART.md`
- Detailed deploy: `DEPLOYMENT.md`
- Technical details: `ARCHITECTURE.md`

# Relix Deployment Guide

Complete step-by-step guide to deploy Relix to Ethereum Sepolia testnet.

## Prerequisites

- Node.js 18+
- npm or yarn
- A funded wallet (0.5+ ETH from faucet)
- Alchemy account (free tier) for RPC endpoint
- Etherscan account (optional, for verification)

## Step 1: Get Sepolia ETH

1. Visit [Sepolia Faucet](https://sepoliafaucet.com)
2. Enter your wallet address
3. Claim 0.5 ETH (you can claim once per day)

Alternative faucets:
- https://www.infura.io/faucet/sepolia
- https://faucets.chain.link/sepolia

## Step 2: Setup Environment

```bash
# Navigate to Relix directory
cd relix

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your settings
nano .env
```

### .env Configuration

```env
# Required: Private key of deployer wallet
# Format: 0x... (64 hex characters)
# WARNING: Never commit this file to git!
PRIVATE_KEY=0x...your_private_key...

# RPC URL for Sepolia
# Get free endpoint from:
# - Alchemy: https://www.alchemy.com/
# - Infura: https://www.infura.io/
# - Quicknode: https://www.quicknode.com/
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY

# Optional: Etherscan API key for verification
# Get from: https://etherscan.io/apis
ETHERSCAN_API_KEY=your_etherscan_api_key
```

## Step 3: Verify Contracts Compile

```bash
# Compile Solidity contracts
npm run compile

# Should output:
# ✓ Compiled successfully
# - RelixEscrow
# - MockUSDC
```

## Step 4: Run Tests (Optional)

```bash
# Run full test suite
npm run test

# Expected output:
# RelixEscrow
#   ✓ Should create an ETH claim
#   ✓ Should allow claiming ETH
#   ✓ ...etc
```

## Step 5: Deploy to Sepolia

```bash
# Deploy contracts
npm run deploy:sepolia

# Expected output:
# 🚀 Deploying Relix contracts to Sepolia...
# 📍 Deploying from account: 0x...
# 💰 Account balance: X.XXX ETH
# ✅ RelixEscrow deployed to: 0x...
# ✅ MockUSDC deployed to: 0x...
# ✨ DEPLOYMENT SUMMARY ✨
# ...
```

## Step 6: Save Contract Addresses

After successful deployment, you'll see:

```
RelixEscrow: 0x123...
MockUSDC: 0x456...
```

These are automatically saved to `deployment.json`

## Step 7: Update Frontend Configuration

### Frontend .env.local

```bash
cd frontend

# Copy example env
cp .env.example .env.local

# Edit with deployed addresses
nano .env.local
```

### Update .env.local

```env
NEXT_PUBLIC_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY
NEXT_PUBLIC_RELIX_ADDRESS=0x123...paste_from_deployment...
NEXT_PUBLIC_MOCK_USDC_ADDRESS=0x456...paste_from_deployment...
```

## Step 8: Install Frontend Dependencies

```bash
# Still in frontend directory
npm install

# Build frontend
npm run build

# Check for errors - should see:
# ✓ Ready in X seconds
```

## Step 9: Run Frontend Locally

```bash
# Start development server
npm run dev

# Should output:
# ► ready - started server on 0.0.0.0:3000
# Open http://localhost:3000
```

## Step 10: Test End-to-End Flow

1. **Open localhost:3000** - see landing page
2. **Click "Create Claim Now"** - navigate to /app
3. **Connect Wallet**:
   - MetaMask should show Sepolia
   - If not, use RainbowKit to switch network
4. **Fill Form**:
   - Amount: 0.1 ETH
   - Token: ETH
   - Receiver: (leave empty)
   - Duration: 7 days
5. **Create Claim**:
   - Sign transaction with MetaMask
   - Wait for confirmation
   - See success page with claim link
6. **Test Claim Link**:
   - Copy link
   - Open in new tab (or new wallet)
   - See claim details
   - Click "Claim Funds"
   - Sign transaction
   - Verify funds received
7. **Check Explorer**:
   - Go to https://sepolia.etherscan.io
   - Search your wallet address
   - Verify transactions

## Step 11: Share Chain Details

Contract addresses:
- **RelixEscrow**: [View on Sepolia](https://sepolia.etherscan.io/address/0x...)
- **MockUSDC**: [View on Sepolia](https://sepolia.etherscan.io/address/0x...)

Frontend: http://localhost:3000 (or deploy to Vercel)

## Troubleshooting

### "Insufficient balance" during deployment

```bash
# Check account balance
node
> const ethers = require('ethers');
> const provider = new ethers.JsonRpcProvider('YOUR_RPC_URL');
> const balance = await provider.getBalance('0x...your_address...');
> console.log(ethers.formatEther(balance));

# Need more test ETH?
# Return to Sepolia Faucet and claim more
```

### "Network mismatch" in frontend

```bash
# Make sure you're on Sepolia
# MetaMask → Network dropdown → Sepolia
# If not there: Add Network → Sepolia details:
# - Chain ID: 11155111
# - RPC: https://eth-sepolia.g.alchemy.com/v2/...
```

### Contract address in frontend still showing 0x000...

```bash
# Make sure .env.local was edited correctly
# Restart dev server: Ctrl+C then npm run dev
# Hard refresh browser: Ctrl+Shift+R
```

### "Connection refused" to RPC

```bash
# Check YOUR_RPC_URL is valid
# Visit https://www.alchemy.com/
# Create free app → Get API key
# Update .env.local with correct URL
```

### Transactions hanging/pending

```bash
# Check gas price on Sepolia Faucet
# Usually very cheap during off-peak hours
# Wait 1-2 minutes for confirmation
# View on https://sepolia.etherscan.io/
```

## Production Deployment

### Deploy Frontend to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

cd frontend

# Deploy
vercel

# Set environment variables:
# - NEXT_PUBLIC_RPC_URL
# - NEXT_PUBLIC_RELIX_ADDRESS
# - NEXT_PUBLIC_MOCK_USDC_ADDRESS

# Get production URL
```

### Deploy SmartContracts to Mainnet

```bash
# WARNING: Real money involved!

# Get mainnet ETH from exchange
# Set PRIVATE_KEY to mainnet wallet
# Update SEPOLIA_RPC_URL to mainnet:
# https://eth-mainnet.g.alchemy.com/v2/YOUR_KEY

# Deploy:
npm run deploy:mainnet

# Verify onEtherscan:
hardhat verify --network mainnet CONTRACT_ADDRESS
```

## Verification

### Verify Contracts on Etherscan

```bash
# After deployment
npx hardhat verify --network sepolia DEPLOYED_ADDRESS

# Example:
npx hardhat verify --network sepolia 0x123456789...

# Then visit: https://sepolia.etherscan.io/address/0x123...
# You should see "Contract Source Code Verified ✓"
```

## Demo Checklist

- ✅ RelixEscrow deployed to Sepolia
- ✅ MockUSDC deployed to Sepolia
- ✅ Frontend running locally/on Vercel
- ✅ Wallet connected (MetaMask/RainbowKit)
- ✅ Created test claim with 0.1 ETH
- ✅ Shared claim link with another wallet
- ✅ Successfully claimed funds
- ✅ Verified on Sepolia Explorer

## Security Checklist

- ✅ Private key in .env (not committed)
- ✅ No secrets in code
- ✅ Use testnet only (not mainnet)
- ✅ Test transactions before production
- ✅ Contract audited (for mainnet)
- ✅ Frontend uses HTTPS (Vercel)

## Next Steps

1. **Create Buildathon Account** - Sign up on platform
2. **Submit Project Info** - Name, description, links
3. **Deploy Frontend** - Use Vercel for public URL
4. **Share Demo** - Get feedback from community
5. **Iterate** - Add features based on feedback

## Judges' Links

Share with judges:
- **Frontend**: https://relix-demo.vercel.app
- **Contracts**:
  - RelixEscrow: https://sepolia.etherscan.io/address/0x...
  - MockUSDC: https://sepolia.etherscan.io/address/0x...
- **Source**: https://github.com/...
- **Demo Video**: https://youtube.com/...

---

**Need Help?**
- Check [README.md](./README.md)
- Review contract source in `contracts/`
- Check tests in `test/`
- Read [Hardhat Docs](https://hardhat.org/docs)

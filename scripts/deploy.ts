import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

async function main() {
  console.log("🚀 Deploying Relix contracts to Sepolia...");

  const [deployer] = await ethers.getSigners();
  console.log(`📍 Deploying from account: ${deployer.address}`);

  // Get balance
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log(`💰 Account balance: ${ethers.formatEther(balance)} ETH`);

  // Deploy RelixEscrow
  console.log("\n📝 Deploying RelixEscrow...");
  const RelixEscrow = await ethers.getContractFactory("RelixEscrow");
  const relixEscrow = await RelixEscrow.deploy();
  await relixEscrow.waitForDeployment();
  const relixEscrowAddress = await relixEscrow.getAddress();
  console.log(`✅ RelixEscrow deployed to: ${relixEscrowAddress}`);

  // Deploy MockUSDC
  console.log("\n📝 Deploying MockUSDC...");
  const MockUSDC = await ethers.getContractFactory("MockUSDC");
  const mockUSDC = await MockUSDC.deploy();
  await mockUSDC.waitForDeployment();
  const mockUSDCAddress = await mockUSDC.getAddress();
  console.log(`✅ MockUSDC deployed to: ${mockUSDCAddress}`);

  // Get ABIs
  const relixAbi = JSON.parse(
    fs.readFileSync(
      path.join(__dirname, "../artifacts/contracts/RelixEscrow.sol/RelixEscrow.json"),
      "utf8"
    )
  ).abi;

  const mockUSDCAbi = JSON.parse(
    fs.readFileSync(
      path.join(__dirname, "../artifacts/contracts/mocks/MockUSDC.sol/MockUSDC.json"),
      "utf8"
    )
  ).abi;

  // Save deployment info
  const deploymentInfo = {
    network: "sepolia",
    chainId: 11155111,
    relixEscrow: relixEscrowAddress,
    mockUSDC: mockUSDCAddress,
    deployer: deployer.address,
    deploymentBlock: await ethers.provider.getBlockNumber(),
    timestamp: new Date().toISOString(),
    relixEscrowAbi: relixAbi,
    mockUSDCAbi: mockUSDCAbi,
  };

  // Save to file
  const deploymentPath = path.join(__dirname, "../deployment.json");
  fs.writeFileSync(deploymentPath, JSON.stringify(deploymentInfo, null, 2));
  console.log(`\n📄 Deployment info saved to: ${deploymentPath}`);

  // Save ABI to frontend
  const relixAbiFrontend = path.join(
    __dirname,
    "../frontend/lib/abis/RelixEscrow.json"
  );
  fs.writeFileSync(relixAbiFrontend, JSON.stringify(relixAbi, null, 2));

  const mockUSDCAbiFrontend = path.join(
    __dirname,
    "../frontend/lib/abis/MockUSDC.json"
  );
  fs.writeFileSync(mockUSDCAbiFrontend, JSON.stringify(mockUSDCAbi, null, 2));

  // Print summary
  console.log("\n" + "=".repeat(60));
  console.log("✨ DEPLOYMENT SUMMARY ✨");
  console.log("=".repeat(60));
  console.log(`Network: Sepolia (Chain ID: 11155111)`);
  console.log(`RelixEscrow: ${relixEscrowAddress}`);
  console.log(`MockUSDC: ${mockUSDCAddress}`);
  console.log(`\nUpdate your .env.local with:`);
  console.log(`NEXT_PUBLIC_RELIX_ADDRESS=${relixEscrowAddress}`);
  console.log(`NEXT_PUBLIC_MOCK_USDC_ADDRESS=${mockUSDCAddress}`);
  console.log("=".repeat(60));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

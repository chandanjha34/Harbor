import { expect } from "chai";
import { ethers } from "hardhat";

describe("RelixEscrow", function () {
  let relixEscrow: any;
  let mockUSDC: any;
  let owner: any;
  let addr1: any;
  let addr2: any;

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();

    // Deploy contracts
    const RelixEscrow = await ethers.getContractFactory("RelixEscrow");
    relixEscrow = await RelixEscrow.deploy();
    await relixEscrow.waitForDeployment();

    const MockUSDC = await ethers.getContractFactory("MockUSDC");
    mockUSDC = await MockUSDC.deploy();
    await mockUSDC.waitForDeployment();

    // Transfer mock USDC to addr1
    await mockUSDC.transfer(addr1.address, ethers.parseUnits("1000", 6));
  });

  describe("ETH Claims", function () {
    it("Should create an ETH claim", async function () {
      const amount = ethers.parseEther("1.0");
      const duration = 7 * 24 * 60 * 60; // 7 days

      const tx = await relixEscrow.createClaimETH(ethers.ZeroAddress, duration, {
        value: amount,
      });

      await expect(tx).to.emit(relixEscrow, "ClaimCreated");

      const claim = await relixEscrow.getClaim(0);
      expect(claim.amount).to.equal(amount);
      expect(claim.creator).to.equal(owner.address);
      expect(claim.claimed).to.be.false;
    });

    it("Should allow claiming ETH with no receiver restriction", async function () {
      const amount = ethers.parseEther("1.0");
      const duration = 7 * 24 * 60 * 60;

      await relixEscrow.createClaimETH(ethers.ZeroAddress, duration, {
        value: amount,
      });

      const initialBalance = await ethers.provider.getBalance(addr1.address);

      const tx = await relixEscrow.connect(addr1).claim(0);
      const receipt = await tx.wait();

      const finalBalance = await ethers.provider.getBalance(addr1.address);
      const gasUsed = (receipt?.gasUsed || 0n) * (receipt?.gasPrice || 0n);
      const expectedBalance = initialBalance + amount - gasUsed;

      expect(finalBalance).to.be.closeTo(expectedBalance, ethers.parseEther("0.001"));
    });

    it("Should restrict claiming to allowed receiver", async function () {
      const amount = ethers.parseEther("1.0");
      const duration = 7 * 24 * 60 * 60;

      await relixEscrow.createClaimETH(addr1.address, duration, {
        value: amount,
      });

      // Try to claim as unauthorized user
      await expect(relixEscrow.connect(addr2).claim(0)).to.be.revertedWithCustomError(
        relixEscrow,
        "NotEligible"
      );

      // Claim as authorized user should succeed
      await expect(relixEscrow.connect(addr1).claim(0)).to.emit(relixEscrow, "ClaimClaimed");
    });
  });

  describe("ERC20 Claims", function () {
    it("Should create an ERC20 claim", async function () {
      const amount = ethers.parseUnits("100", 6);
      const duration = 7 * 24 * 60 * 60;

      // Approve spending
      await mockUSDC
        .connect(addr1)
        .approve(await relixEscrow.getAddress(), amount);

      const tx = await relixEscrow
        .connect(addr1)
        .createClaimERC20(
          await mockUSDC.getAddress(),
          amount,
          ethers.ZeroAddress,
          duration
        );

      await expect(tx).to.emit(relixEscrow, "ClaimCreated");
    });

    it("Should allow claiming ERC20 tokens", async function () {
      const amount = ethers.parseUnits("100", 6);
      const duration = 7 * 24 * 60 * 60;

      // Approve and create claim
      await mockUSDC
        .connect(addr1)
        .approve(await relixEscrow.getAddress(), amount);

      await relixEscrow
        .connect(addr1)
        .createClaimERC20(
          await mockUSDC.getAddress(),
          amount,
          ethers.ZeroAddress,
          duration
        );

      // Claim
      await relixEscrow.connect(addr2).claim(0);

      const balance = await mockUSDC.balanceOf(addr2.address);
      expect(balance).to.equal(amount);
    });
  });

  describe("Expiry and Cancellation", function () {
    it("Should not allow claiming after expiry", async function () {
      const amount = ethers.parseEther("1.0");
      const duration = 1; // 1 second

      await relixEscrow.createClaimETH(ethers.ZeroAddress, duration, {
        value: amount,
      });

      // Wait for expiry
      await ethers.provider.send("evm_increaseTime", [2]);
      await ethers.provider.send("evm_mine", []);

      await expect(relixEscrow.connect(addr1).claim(0)).to.be.revertedWithCustomError(
        relixEscrow,
        "InvalidExpiry"
      );
    });

    it("Should allow creator to cancel expired claim", async function () {
      const amount = ethers.parseEther("1.0");
      const duration = 1;

      await relixEscrow.createClaimETH(ethers.ZeroAddress, duration, {
        value: amount,
      });

      // Wait for expiry
      await ethers.provider.send("evm_increaseTime", [2]);
      await ethers.provider.send("evm_mine", []);

      const initialBalance = await ethers.provider.getBalance(owner.address);

      const tx = await relixEscrow.cancelExpired(0);
      await expect(tx).to.emit(relixEscrow, "ClaimCancelled");

      const claim = await relixEscrow.getClaim(0);
      expect(claim.cancelled).to.be.true;
    });

    it("Should allow creator to cancel claim before expiry", async function () {
      const amount = ethers.parseEther("1.0");
      const duration = 7 * 24 * 60 * 60;

      await relixEscrow.createClaimETH(ethers.ZeroAddress, duration, {
        value: amount,
      });

      await expect(relixEscrow.cancelClaim(0)).to.emit(relixEscrow, "ClaimCancelled");

      const claim = await relixEscrow.getClaim(0);
      expect(claim.cancelled).to.be.true;
    });
  });

  describe("View functions", function () {
    it("Should correctly report claim validity", async function () {
      const amount = ethers.parseEther("1.0");
      const duration = 7 * 24 * 60 * 60;

      await relixEscrow.createClaimETH(ethers.ZeroAddress, duration, {
        value: amount,
      });

      expect(await relixEscrow.isClaimValid(0)).to.be.true;
      expect(await relixEscrow.isClaimExpired(0)).to.be.false;
    });
  });
});

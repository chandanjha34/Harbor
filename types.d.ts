// TypeScript support for Hardhat
declare module "*.sol" {
  import type { ContractFactory } from "ethers";
  const content: ContractFactory;
  export default content;
}

// scripts/deploy-PrivateIdentityVerifier.ts
import { ethers } from "hardhat";

async function main() {
  // ethers v6 建議用這種寫法
  const verifier = await ethers.deployContract("PrivateIdentityVerifier");

  // 等待部署完成（取代舊的 verifier.deployed()）
  await verifier.waitForDeployment();

  const address = await verifier.getAddress();
  console.log("PrivateIdentityVerifier deployed to:", address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

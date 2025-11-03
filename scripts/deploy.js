const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying FarmerInsurance Contract...\n");

  const [deployer] = await hre.ethers.getSigners();
  
  console.log("Deploying with account:", deployer.address);
  console.log("Account balance:", (await hre.ethers.provider.getBalance(deployer.address)).toString());
  console.log("");

  const FarmerInsurance = await hre.ethers.getContractFactory("FarmerInsurance");
  const contract = await FarmerInsurance.deploy();
  
  await contract.waitForDeployment();
  
  const contractAddress = await contract.getAddress();
  console.log("✅ FarmerInsurance deployed to:", contractAddress);
  console.log("");

  // Fund the contract with some ETH for claim payouts
  console.log("💰 Funding contract for claim payouts...");
  const fundTx = await deployer.sendTransaction({
    to: contractAddress,
    value: hre.ethers.parseEther("5.0")
  });
  await fundTx.wait();
  console.log("✅ Contract funded with 5 ETH");
  console.log("");

  // Display default insurance packs
  console.log("📦 Default Insurance Packs Created:");
  for (let i = 0; i < 3; i++) {
    const pack = await contract.getInsurancePack(i);
    console.log(`\nPack ${i}: ${pack.packName}`);
    console.log(`  Premium: ${hre.ethers.formatEther(pack.premiumAmount)} ETH`);
    console.log(`  Coverage: ${hre.ethers.formatEther(pack.coverageAmount)} ETH`);
    console.log(`  Duration: ${pack.durationInDays} days`);
  }
  console.log("");
  console.log("=".repeat(60));
  console.log("Deployment Summary:");
  console.log("=".repeat(60));
  console.log("Contract Address:", contractAddress);
  console.log("Insurer Address:", deployer.address);
  console.log("Contract Balance:", hre.ethers.formatEther(await contract.getContractBalance()), "ETH");
  console.log("=".repeat(60));
  console.log("\n✨ Deployment completed successfully!");
  console.log("\nNext steps:");
  console.log("1. Run simulation: npx hardhat run scripts/test-simulation.js --network localhost");
  console.log("2. Or interact via console: npx hardhat console --network localhost");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

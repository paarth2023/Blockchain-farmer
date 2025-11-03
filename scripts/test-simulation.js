const hre = require("hardhat");
const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 Starting Farmer Insurance Simulation...\n");

  // Get signers (dummy accounts)
  const [insurer, farmer1, farmer2, farmer3] = await ethers.getSigners();
  
  console.log("👥 Accounts:");
  console.log("Insurer:", insurer.address);
  console.log("Farmer 1:", farmer1.address);
  console.log("Farmer 2:", farmer2.address);
  console.log("Farmer 3:", farmer3.address);
  console.log("\n" + "=".repeat(60) + "\n");

  // Deploy contract
  console.log("📝 Deploying FarmerInsurance contract...");
  const FarmerInsurance = await ethers.getContractFactory("FarmerInsurance");
  const contract = await FarmerInsurance.deploy();
  await contract.waitForDeployment();
  const contractAddress = await contract.getAddress();
  console.log("✅ Contract deployed to:", contractAddress);
  console.log("\n" + "=".repeat(60) + "\n");

  // Fund the contract for claims
  console.log("💰 Funding contract for claim payouts...");
  await insurer.sendTransaction({
    to: contractAddress,
    value: ethers.parseEther("10.0")
  });
  console.log("✅ Contract funded with 10 ETH");
  console.log("Contract Balance:", ethers.formatEther(await contract.getContractBalance()), "ETH");
  console.log("\n" + "=".repeat(60) + "\n");

  // Check default insurance packs
  console.log("📦 Available Insurance Packs:");
  for (let i = 0; i < 3; i++) {
    const pack = await contract.getInsurancePack(i);
    console.log(`Pack ${i}: ${pack.packName}`);
    console.log(`  Premium: ${ethers.formatEther(pack.premiumAmount)} ETH`);
    console.log(`  Coverage: ${ethers.formatEther(pack.coverageAmount)} ETH`);
    console.log(`  Duration: ${pack.durationInDays} days\n`);
  }
  console.log("=".repeat(60) + "\n");

  // Register Farmer 1
  console.log("👨‍🌾 Registering Farmer 1...");
  const tx1 = await contract.connect(farmer1).registerFarmer(
    "Rajesh Kumar",
    "Wheat",
    "30.7333",
    "76.7794"
  );
  await tx1.wait();
  console.log("✅ Farmer 1 registered");
  
  const farmerDetails1 = await contract.getFarmer(farmer1.address);
  console.log(`  Name: ${farmerDetails1.name}`);
  console.log(`  Crop: ${farmerDetails1.crop}`);
  console.log(`  Location: ${farmerDetails1.latitude}, ${farmerDetails1.longitude}`);
  console.log("\n" + "=".repeat(60) + "\n");

  // Register Farmer 2
  console.log("👨‍🌾 Registering Farmer 2...");
  const tx2 = await contract.connect(farmer2).registerFarmer(
    "Priya Sharma",
    "Rice",
    "28.6139",
    "77.2090"
  );
  await tx2.wait();
  console.log("✅ Farmer 2 registered");
  
  const farmerDetails2 = await contract.getFarmer(farmer2.address);
  console.log(`  Name: ${farmerDetails2.name}`);
  console.log(`  Crop: ${farmerDetails2.crop}`);
  console.log(`  Location: ${farmerDetails2.latitude}, ${farmerDetails2.longitude}`);
  console.log("\n" + "=".repeat(60) + "\n");

  // Register Farmer 3
  console.log("👨‍🌾 Registering Farmer 3...");
  const tx3 = await contract.connect(farmer3).registerFarmer(
    "Amit Patel",
    "Cotton",
    "23.0225",
    "72.5714"
  );
  await tx3.wait();
  console.log("✅ Farmer 3 registered");
  
  const farmerDetails3 = await contract.getFarmer(farmer3.address);
  console.log(`  Name: ${farmerDetails3.name}`);
  console.log(`  Crop: ${farmerDetails3.crop}`);
  console.log(`  Location: ${farmerDetails3.latitude}, ${farmerDetails3.longitude}`);
  console.log("\n" + "=".repeat(60) + "\n");

  // Farmer 1 purchases Basic Plan (Pack 0)
  console.log("💳 Farmer 1 purchasing Basic Plan...");
  const pack0 = await contract.getInsurancePack(0);
  const tx4 = await contract.connect(farmer1).purchasePolicy(0, {
    value: pack0.premiumAmount
  });
  await tx4.wait();
  console.log("✅ Farmer 1 purchased Basic Plan");
  
  const policy1 = await contract.getPolicy(farmer1.address);
  console.log(`  Pack ID: ${policy1.packId}`);
  console.log(`  Active: ${policy1.isActive}`);
  console.log(`  Has Claimed: ${policy1.hasClaimed}`);
  console.log("\n" + "=".repeat(60) + "\n");

  // Farmer 2 purchases Standard Plan (Pack 1)
  console.log("💳 Farmer 2 purchasing Standard Plan...");
  const pack1 = await contract.getInsurancePack(1);
  const tx5 = await contract.connect(farmer2).purchasePolicy(1, {
    value: pack1.premiumAmount
  });
  await tx5.wait();
  console.log("✅ Farmer 2 purchased Standard Plan");
  
  const policy2 = await contract.getPolicy(farmer2.address);
  console.log(`  Pack ID: ${policy2.packId}`);
  console.log(`  Active: ${policy2.isActive}`);
  console.log(`  Has Claimed: ${policy2.hasClaimed}`);
  console.log("\n" + "=".repeat(60) + "\n");

  // Farmer 1 files a claim
  console.log("📋 Farmer 1 filing a claim...");
  const tx6 = await contract.connect(farmer1).fileClaim();
  await tx6.wait();
  console.log("✅ Farmer 1 filed claim");
  
  const policy1Updated = await contract.getPolicy(farmer1.address);
  console.log(`  Has Claimed: ${policy1Updated.hasClaimed}`);
  console.log(`  Claim Amount: ${ethers.formatEther(policy1Updated.claimAmount)} ETH`);
  console.log(`  Policy Active: ${policy1Updated.isActive}`);
  console.log("\n" + "=".repeat(60) + "\n");

  // Insurer approves Farmer 1's claim
  console.log("✅ Insurer approving Farmer 1's claim...");
  const balanceBefore = await ethers.provider.getBalance(farmer1.address);
  const tx7 = await contract.connect(insurer).approveClaim(farmer1.address);
  await tx7.wait();
  const balanceAfter = await ethers.provider.getBalance(farmer1.address);
  console.log("✅ Claim approved and paid");
  console.log(`  Farmer 1 received: ${ethers.formatEther(balanceAfter - balanceBefore)} ETH`);
  console.log("\n" + "=".repeat(60) + "\n");

  // Try to claim again (should fail)
  console.log("❌ Testing duplicate claim (should fail)...");
  try {
    await contract.connect(farmer1).fileClaim();
    console.log("⚠️  ERROR: Duplicate claim should have failed!");
  } catch (error) {
    console.log("✅ Duplicate claim correctly rejected");
    console.log(`  Reason: ${error.message.split('(')[0]}`);
  }
  console.log("\n" + "=".repeat(60) + "\n");

  // Try unregistered farmer (should fail)
  console.log("❌ Testing unregistered farmer claim (should fail)...");
  const [, , , , unregisteredFarmer] = await ethers.getSigners();
  try {
    await contract.connect(unregisteredFarmer).purchasePolicy(0, {
      value: pack0.premiumAmount
    });
    console.log("⚠️  ERROR: Unregistered farmer should not be able to purchase!");
  } catch (error) {
    console.log("✅ Unregistered farmer correctly rejected");
    console.log(`  Reason: Farmer not registered`);
  }
  console.log("\n" + "=".repeat(60) + "\n");

  // Final Summary
  console.log("📊 FINAL SUMMARY");
  console.log("=".repeat(60));
  console.log(`Total Farmers Registered: 3`);
  console.log(`Active Policies: 1 (Farmer 2)`);
  console.log(`Claims Processed: 1 (Farmer 1 - ${ethers.formatEther(pack0.coverageAmount)} ETH)`);
  console.log(`Contract Balance: ${ethers.formatEther(await contract.getContractBalance())} ETH`);
  console.log("=".repeat(60));
  
  console.log("\n✨ Simulation completed successfully!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

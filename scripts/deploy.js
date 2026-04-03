const hre = require('hardhat');

async function main() {
  const Voting = await hre.ethers.getContractFactory('Voting');
  const voting = await Voting.deploy();
  await voting.waitForDeployment();

  const address = await voting.getAddress();
  const network = await hre.ethers.provider.getNetwork();

  console.log(`Voting deployed to: ${address}`);
  console.log(`Chain ID: ${network.chainId.toString()}`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});

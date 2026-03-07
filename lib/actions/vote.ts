import { ethers } from "ethers";
import { getVotingContract } from "@/utils/getContract";

export const vote = async (candidateId: number): Promise<ethers.TransactionResponse> => {
  if (!window.ethereum) {
    throw new Error("MetaMask is not installed");
  }

  await window.ethereum.request({ method: "eth_requestAccounts" });

  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  const targetChainIdStr = process.env.NEXT_PUBLIC_CHAIN_ID;
  if (targetChainIdStr) {
    const network = await provider.getNetwork();
    const target = BigInt(targetChainIdStr);
    if (network.chainId !== target) {
      throw new Error(`Wrong network. Please switch to chain ID ${targetChainIdStr}.`);
    }
  }

  const contract = getVotingContract(signer);

  const tx = await contract.vote(candidateId);
  await tx.wait();
  return tx;
};

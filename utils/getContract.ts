import { ethers } from 'ethers';
import contractJson from '../contracts/Voting.json';

const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS as string;
const ABI = contractJson.abi;

export const getVotingContract = (
  signerOrProvider: ethers.Signer | ethers.Provider
) => {
  if (!CONTRACT_ADDRESS || !ethers.isAddress(CONTRACT_ADDRESS)) {
    throw new Error('Contract address is not configured or invalid');
  }
  return new ethers.Contract(CONTRACT_ADDRESS, ABI, signerOrProvider);
};

export const getVotesForCandidate = async (
  candidateId: number
): Promise<number> => {
  if (!window.ethereum) throw new Error('Metamask not found');
  if (!CONTRACT_ADDRESS || !ethers.isAddress(CONTRACT_ADDRESS)) {
    throw new Error('Contract address is not configured or invalid');
  }

  const provider = new ethers.BrowserProvider(window.ethereum);
  const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, provider);

  const votes: bigint = await contract.getVotes(candidateId);
  return Number(votes);
};

export const getTotalVotesCast = async (): Promise<number> => {
  if (!window.ethereum) throw new Error('Metamask not found');
  if (!CONTRACT_ADDRESS || !ethers.isAddress(CONTRACT_ADDRESS)) {
    throw new Error('Contract address is not configured or invalid');
  }

  const provider = new ethers.BrowserProvider(window.ethereum);
  // Read-only calls do not need a signer; using the provider avoids
  // unnecessary wallet-connection requirements on dashboard pages.
  const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, provider);

  const totalVotes: bigint = await contract.getTotalVotesCast();
  return Number(totalVotes);
};

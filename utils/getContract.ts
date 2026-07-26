import { ethers } from 'ethers';
import contractJson from '../contracts/Voting.json';

const getContractAddress = () =>
  process.env.NEXT_PUBLIC_CONTRACT_ADDRESS as string;
const getABI = () => contractJson.abi;

export const getVotingContract = (
  signerOrProvider: ethers.Signer | ethers.Provider
) => {
  const address = getContractAddress();
  if (!address || !ethers.isAddress(address)) {
    throw new Error('Contract address is not configured or invalid');
  }
  return new ethers.Contract(address, getABI(), signerOrProvider);
};

export const getVotesForCandidate = async (
  candidateId: number
): Promise<number> => {
  if (!window.ethereum) throw new Error('Metamask not found');
  const address = getContractAddress();
  if (!address || !ethers.isAddress(address)) {
    throw new Error('Contract address is not configured or invalid');
  }

  const provider = new ethers.BrowserProvider(window.ethereum);
  const contract = new ethers.Contract(address, getABI(), provider);

  const votes: bigint = await contract.getVotes(candidateId);
  return Number(votes);
};

export const getTotalVotesCast = async (): Promise<number> => {
  if (!window.ethereum) throw new Error('Metamask not found');
  const address = getContractAddress();
  if (!address || !ethers.isAddress(address)) {
    throw new Error('Contract address is not configured or invalid');
  }

  const provider = new ethers.BrowserProvider(window.ethereum);
  // Read-only calls do not need a signer; using the provider avoids
  // unnecessary wallet-connection requirements on dashboard pages.
  const contract = new ethers.Contract(address, getABI(), provider);

  const totalVotes: bigint = await contract.getTotalVotesCast();
  return Number(totalVotes);
};


import { Candidate } from './types';

export const SEPOLIA_CHAIN_ID = 11155111;

export const MOCK_CANDIDATES: Candidate[] = [
  { id: 1, name: "Alice", slogan: "For a brighter, decentralized future." },
  { id: 2, name: "Bob", slogan: "Building trust, one block at a time." },
  { id: 3, name: "Charlie", slogan: "Innovating governance for everyone." },
];

export const MOCK_CONTRACT_ADDRESS = "0x1234567890123456789012345678901234567890";

// A mock Merkle root for whitelisted voters. In a real app, this would be generated off-chain.
export const MOCK_MERKLE_ROOT = "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890";

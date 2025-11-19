export enum ElectionStatus {
  NOT_STARTED = "Not Started",
  COMMIT = "Commit Phase",
  REVEAL = "Reveal Phase",
  ENDED = "Ended",
}

export interface Candidate {
  id: number;
  name: string;
  slogan: string;
}

export interface VoteResult {
  candidateId: number;
  name: string;
  votes: number;
}

export interface VoteCommitment {
  voter: string;
  commitment: string;
}

export interface VoteAction {
  type: 'commit' | 'reveal';
  voter: string;
  data: { [key: string]: any };
  timestamp: number;
  txHash: string; // Mock transaction hash
}
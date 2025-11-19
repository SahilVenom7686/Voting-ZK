import { ElectionStatus, Candidate, VoteResult, VoteCommitment, VoteAction } from '../types';
import { MOCK_CANDIDATES, MOCK_MERKLE_ROOT } from '../constants';

// --- MOCK BLOCKCHAIN STATE ---
let currentStatus: ElectionStatus = ElectionStatus.COMMIT;
const commitments: Map<string, string> = new Map(); // voter address -> commitment hash
const revealedVotes: Map<string, number> = new Map(); // voter address -> candidateId
const voteHistory: VoteAction[] = [];

const whitelistedVoters = [
    "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266", // Mock wallet address
    "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
];

// --- SIMULATED WEB3/CRYPTO HELPERS ---
const mockKeccak256 = async (data: string): Promise<string> => {
    const textEncoder = new TextEncoder();
    const dataBytes = textEncoder.encode(data);
    const buffer = await crypto.subtle.digest('SHA-256', dataBytes);
    return `0x${Array.from(new Uint8Array(buffer)).map(b => b.toString(16).padStart(2, '0')).join('')}`;
};

const verifyMerkleProof = (proof: string[], leaf: string, root: string): boolean => {
    console.log("Verifying Merkle proof:", { proof, leaf, root });
    return whitelistedVoters.includes(leaf);
};

// --- MOCK SERVICE API ---
class BlockchainService {
    private account: string | null = null;
    
    constructor() {
        // Simulate election phase changes over time
        setTimeout(() => {
            console.log("Election phase changed to REVEAL");
            currentStatus = ElectionStatus.REVEAL;
        }, 120000); // Change to reveal after 2 minutes

        setTimeout(() => {
            console.log("Election phase changed to ENDED");
            currentStatus = ElectionStatus.ENDED;
        }, 240000); // Change to ended after 4 minutes
    }

    private async simulateDelay(ms = 1500) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    async connectWallet(): Promise<string> {
        await this.simulateDelay(500);
        this.account = "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266";
        return this.account;
    }
    
    getAccount(): string | null {
        return this.account;
    }

    async getElectionStatus(): Promise<ElectionStatus> {
        await this.simulateDelay(100);
        return currentStatus;
    }

    async getCandidates(): Promise<Candidate[]> {
        await this.simulateDelay(200);
        return MOCK_CANDIDATES;
    }

    async commitVote(candidateId: number, secret: string, proof: string[]): Promise<string> {
        await this.simulateDelay();
        if (currentStatus !== ElectionStatus.COMMIT) {
            throw new Error("Vote commitment phase is not active.");
        }
        if (!this.account) {
            throw new Error("Wallet not connected.");
        }
        if (commitments.has(this.account)) {
            throw new Error("You have already committed your vote.");
        }
        
        const isWhitelisted = verifyMerkleProof(proof, this.account, MOCK_MERKLE_ROOT);
        if(!isWhitelisted){
            throw new Error("Your address is not on the voter whitelist.");
        }

        const voteData = JSON.stringify({ vote: candidateId, secret });
        const commitmentHash = await mockKeccak256(voteData);
        commitments.set(this.account, commitmentHash);

        // Log action to history
        voteHistory.push({
            type: 'commit',
            voter: this.account,
            data: { commitment: commitmentHash },
            timestamp: Date.now(),
            txHash: `0x${crypto.randomUUID().replace(/-/g, '')}`
        });

        console.log(`Vote committed by ${this.account} with hash: ${commitmentHash}`);
        return "Your vote has been securely committed. Remember to reveal it in the next phase!";
    }

    async revealVote(candidateId: number, secret:string): Promise<string> {
        await this.simulateDelay();
        if (currentStatus !== ElectionStatus.REVEAL) {
            throw new Error("Vote reveal phase is not active.");
        }
        if (!this.account) {
            throw new Error("Wallet not connected.");
        }
        if (!commitments.has(this.account)) {
            throw new Error("You did not commit a vote in the previous phase.");
        }
        if (revealedVotes.has(this.account)) {
            throw new Error("You have already revealed your vote.");
        }

        const voteData = JSON.stringify({ vote: candidateId, secret });
        const revealedHash = await mockKeccak256(voteData);
        const storedCommitment = commitments.get(this.account);

        if (revealedHash !== storedCommitment) {
            throw new Error("The revealed vote does not match your commitment. Check your candidate choice and secret.");
        }

        revealedVotes.set(this.account, candidateId);
        
        // Log action to history
         voteHistory.push({
            type: 'reveal',
            voter: this.account,
            data: { candidateId },
            timestamp: Date.now(),
            txHash: `0x${crypto.randomUUID().replace(/-/g, '')}`
        });

        console.log(`Vote revealed by ${this.account} for candidate: ${candidateId}`);
        return "Your vote has been successfully revealed and counted!";
    }

    async getResults(): Promise<VoteResult[]> {
        await this.simulateDelay(300);
        if (currentStatus !== ElectionStatus.ENDED) {
            throw new Error("Results are not available until the election has ended.");
        }

        const results: VoteResult[] = MOCK_CANDIDATES.map(c => ({
            candidateId: c.id,
            name: c.name,
            votes: 0,
        }));

        for (const candidateId of revealedVotes.values()) {
            const result = results.find(r => r.candidateId === candidateId);
            if (result) {
                result.votes += 1;
            }
        }
        
        return results.sort((a,b) => b.votes - a.votes);
    }
    
    async getVoteHistory(voterAddress: string): Promise<VoteAction[]> {
        await this.simulateDelay(150);
        return voteHistory.filter(action => action.voter === voterAddress);
    }
}

export const blockchainService = new BlockchainService();
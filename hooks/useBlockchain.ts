import { useState, useEffect, useCallback } from 'react';
import { blockchainService } from '../services/blockchainService';
import { ElectionStatus, Candidate, VoteResult, VoteAction } from '../types';
import { SEPOLIA_CHAIN_ID } from '../constants';

// In a real app with wagmi, this would be `useAccount` and `useNetwork`
const useMockWagmi = () => {
  const [account, setAccount] = useState<string | null>(null);
  // Simulating chainId, starts on a wrong network
  const [chainId, setChainId] = useState<number>(1); 

  useEffect(() => {
    // Simulate switching to the correct network after a delay for demonstration
    const timer = setTimeout(() => {
        setChainId(SEPOLIA_CHAIN_ID);
        console.log("Switched to Sepolia network (simulated)");
    }, 4000);
    return () => clearTimeout(timer);
  }, []);

  return { 
    account, 
    setAccount, 
    isWrongNetwork: chainId !== SEPOLIA_CHAIN_ID
  };
};

export const useBlockchain = () => {
  const { account, setAccount, isWrongNetwork } = useMockWagmi();
  const [electionStatus, setElectionStatus] = useState<ElectionStatus>(ElectionStatus.NOT_STARTED);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [results, setResults] = useState<VoteResult[]>([]);
  const [history, setHistory] = useState<VoteAction[]>([]);

  const fetchHistory = useCallback(async () => {
    if (account) {
        try {
            const userHistory = await blockchainService.getVoteHistory(account);
            setHistory(userHistory);
        } catch (error) {
            console.error("Failed to fetch vote history:", error);
        }
    }
  }, [account]);

  const fetchState = useCallback(async () => {
    try {
      const status = await blockchainService.getElectionStatus();
      setElectionStatus(status);

      if (status !== ElectionStatus.NOT_STARTED) {
        const cands = await blockchainService.getCandidates();
        setCandidates(cands);
      }

      if (status === ElectionStatus.ENDED) {
        const res = await blockchainService.getResults();
        setResults(res);
      }
      
      await fetchHistory();

    } catch (error) {
      console.error("Failed to fetch blockchain state:", error);
    }
  }, [fetchHistory]);

  useEffect(() => {
    fetchState();
    const interval = setInterval(fetchState, 5000); // Poll for status changes
    return () => clearInterval(interval);
  }, [fetchState]);
  
  const connectWallet = useCallback(async () => {
    try {
      const newAccount = await blockchainService.connectWallet();
      setAccount(newAccount);
    } catch (error) {
      console.error("Failed to connect wallet:", error);
    }
  }, [setAccount]);

  const commitVote = useCallback(async (candidateId: number, secret: string, proof: string[]) => {
    const res = await blockchainService.commitVote(candidateId, secret, proof);
    fetchHistory();
    return res;
  }, [fetchHistory]);
  
  const revealVote = useCallback(async (candidateId: number, secret: string) => {
    const res = await blockchainService.revealVote(candidateId, secret);
    fetchState(); // Re-fetch state to update results and history after reveal
    return res;
  }, [fetchState]);

  return {
    account,
    electionStatus,
    candidates,
    results,
    history,
    isWrongNetwork,
    connectWallet,
    commitVote,
    revealVote,
  };
};
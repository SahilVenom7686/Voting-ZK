import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { StatusCard } from './components/StatusCard';
import { CommitCard } from './components/CommitCard';
import { RevealCard } from './components/RevealCard';
import { ResultsCard } from './components/ResultsCard';
import { NetworkModal } from './components/NetworkModal';
import { HistoryModal } from './components/HistoryModal';
import { useBlockchain } from './hooks/useBlockchain';
import { ElectionStatus } from './types';
import { SEPOLIA_CHAIN_ID } from './constants';

type Theme = 'light' | 'dark';

const App: React.FC = () => {
  const {
    account,
    electionStatus,
    candidates,
    results,
    history,
    isWrongNetwork,
    connectWallet,
    commitVote,
    revealVote,
  } = useBlockchain();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  
  const [theme, setTheme] = useState<Theme>(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light' || savedTheme === 'dark') {
      return savedTheme;
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove(theme === 'dark' ? 'light' : 'dark');
    root.classList.add(theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'dark' ? 'light' : 'dark'));
  };

  const handleAction = async (action: () => Promise<string>) => {
    setIsLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const successMessage = await action();
      setSuccess(successMessage);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
      setTimeout(() => {
        setSuccess(null);
        setError(null);
      }, 5000);
    }
  };
  
  const handleCommitVote = async (candidateId: number, secret: string, proof: string[]) => {
    await handleAction(() => commitVote(candidateId, secret, proof));
  };
  
  const handleRevealVote = async (candidateId: number, secret: string) => {
    await handleAction(() => revealVote(candidateId, secret));
  };

  const renderContent = () => {
    if (!account) {
      return (
        <div className="text-center">
          <p className="text-xl mb-4 text-gray-600 dark:text-gray-300">Please connect your wallet to participate.</p>
        </div>
      );
    }
    
    if (isWrongNetwork) {
        return null; // The modal will be displayed
    }

    switch (electionStatus) {
      case ElectionStatus.COMMIT:
        return <CommitCard candidates={candidates} onCommit={handleCommitVote} isLoading={isLoading} />;
      case ElectionStatus.REVEAL:
        return <RevealCard candidates={candidates} onReveal={handleRevealVote} isLoading={isLoading} />;
      case ElectionStatus.ENDED:
        return <ResultsCard results={results} />;
      case ElectionStatus.NOT_STARTED:
      default:
        return <p className="text-center text-xl text-gray-500 dark:text-gray-400">The election has not started yet. Please check back later.</p>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white font-sans flex flex-col items-center p-4 sm:p-6 lg:p-8 transition-colors duration-300">
      {isWrongNetwork && <NetworkModal expectedChainId={SEPOLIA_CHAIN_ID} />}
      <HistoryModal isOpen={showHistoryModal} onClose={() => setShowHistoryModal(false)} history={history} />
      <Header account={account} onConnect={connectWallet} theme={theme} toggleTheme={toggleTheme} onShowHistory={() => setShowHistoryModal(true)} />
      <main className="w-full max-w-4xl mx-auto mt-8 flex flex-col gap-8">
        <StatusCard status={electionStatus} />

        {error && <div className="bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg text-center" role="alert">{error}</div>}
        {success && <div className="bg-green-500/10 border border-green-500/30 text-green-700 dark:text-green-300 px-4 py-3 rounded-lg text-center" role="alert">{success}</div>}

        <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm border border-gray-200 dark:border-gray-700 rounded-2xl p-6 sm:p-8 shadow-lg dark:shadow-2xl dark:shadow-indigo-500/10">
          {renderContent()}
        </div>
      </main>
       <footer className="text-center mt-12 text-gray-500 dark:text-gray-500 text-sm">
          <p>ZK-Vote &copy; 2024. A decentralized application for secure and private voting.</p>
          <p>This is a simulated dApp for demonstration purposes.</p>
      </footer>
    </div>
  );
};

export default App;
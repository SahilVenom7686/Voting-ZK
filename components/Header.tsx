import React from 'react';

interface HeaderProps {
  account: string | null;
  onConnect: () => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  onShowHistory: () => void;
}

export const Header: React.FC<HeaderProps> = ({ account, onConnect, theme, toggleTheme, onShowHistory }) => {
  const shortAddress = account ? `${account.substring(0, 6)}...${account.substring(account.length - 4)}` : null;

  return (
    <header className="w-full max-w-6xl mx-auto flex justify-between items-center py-4 px-6 bg-white/50 dark:bg-gray-800/30 backdrop-blur-md border border-gray-200 dark:border-gray-700 rounded-2xl shadow-md dark:shadow-lg">
      <div className="flex items-center gap-3">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-indigo-500 dark:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h1 className="text-xl sm:text-2xl font-bold tracking-wider text-gray-900 dark:text-white">
          ZK-Vote
        </h1>
      </div>
      <div className="flex items-center gap-2 sm:gap-4">
        {account && (
           <button onClick={onShowHistory} className="hidden sm:inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 bg-gray-200/50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-300/70 dark:hover:bg-gray-600/70 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
             History
          </button>
        )}
        <button
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
        >
          {theme === 'dark' ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          )}
        </button>
        <button
          onClick={onConnect}
          disabled={!!account}
          className={`px-3 sm:px-4 py-2 text-sm font-semibold rounded-lg transition-all duration-300 ease-in-out whitespace-nowrap ${
            account
              ? 'bg-green-600/10 dark:bg-green-500/20 text-green-700 dark:text-green-300 cursor-default flex items-center gap-2 border border-green-600/20 dark:border-green-500'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white transform hover:scale-105 active:scale-95 border border-indigo-500'
          }`}
        >
          {account ? (
            <>
              <span className="w-2 h-2 bg-green-500 dark:bg-green-400 rounded-full animate-pulse"></span>
              {shortAddress}
            </>
          ) : (
            'Connect Wallet'
          )}
        </button>
      </div>
    </header>
  );
};
import React from 'react';

interface NetworkModalProps {
    expectedChainId: number;
}

// Map chain IDs to names for user-friendliness
const chainIdToName: { [key: number]: string } = {
    1: 'Ethereum Mainnet',
    11155111: 'Sepolia Testnet',
};


export const NetworkModal: React.FC<NetworkModalProps> = ({ expectedChainId }) => {
    const networkName = chainIdToName[expectedChainId] || `Chain ID ${expectedChainId}`;

    return (
        <div 
            className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50"
            aria-modal="true"
            role="dialog"
        >
            <div className="bg-white dark:bg-gray-800 border border-red-500/30 rounded-2xl shadow-2xl p-8 max-w-sm w-full text-center transform transition-all animate-fade-in-up">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-500/10 mb-4">
                   <svg className="h-6 w-6 text-red-500 dark:text-red-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m0-10.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.75c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.57-.598-3.75h-.152c-3.196 0-6.1-1.249-8.25-3.286zm0 13.036h.008v.008h-.008v-.008z" />
                    </svg>
                </div>
                <h3 className="text-lg font-medium leading-6 text-gray-900 dark:text-white" id="modal-title">
                    Wrong Network Detected
                </h3>
                <div className="mt-2">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        Please switch your wallet's network to the <span className="font-bold text-red-600 dark:text-red-300">{networkName}</span> to use this application.
                    </p>
                </div>
                 <div className="mt-5">
                    <p className="text-xs text-gray-500">The app will automatically update once you switch.</p>
                </div>
            </div>
        </div>
    );
};
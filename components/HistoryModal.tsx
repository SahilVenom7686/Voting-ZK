import React from 'react';
import { VoteAction } from '../types';

interface HistoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    history: VoteAction[];
}

const HistoryItem: React.FC<{ item: VoteAction }> = ({ item }) => {
    const isCommit = item.type === 'commit';
    const title = isCommit ? 'Vote Committed' : 'Vote Revealed';
    const icon = isCommit ? (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
    ) : (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-teal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
        </svg>
    );

    return (
        <li className="flex gap-4">
            <div className={`relative mt-1 flex h-10 w-10 flex-none items-center justify-center rounded-full ${isCommit ? 'bg-indigo-500/10' : 'bg-teal-500/10'}`}>
                {icon}
            </div>
            <div className="flex-auto py-1">
                <div className="flex justify-between items-center">
                    <p className="text-gray-800 dark:text-gray-100 font-medium">{title}</p>
                    <p className="text-xs text-gray-500">{new Date(item.timestamp).toLocaleString()}</p>
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400 font-mono break-all">
                    {isCommit ? `Hash: ${item.data.commitment.substring(0,24)}...` : `Candidate ID: ${item.data.candidateId}`}
                </div>
            </div>
        </li>
    );
};

export const HistoryModal: React.FC<HistoryModalProps> = ({ isOpen, onClose, history }) => {
    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50"
            aria-modal="true"
            role="dialog"
            onClick={onClose}
        >
            <div 
                className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-2xl shadow-2xl p-6 max-w-md w-full text-left transform transition-all animate-fade-in-up"
                onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside
            >
                <div className="flex justify-between items-center mb-4">
                     <h3 className="text-lg font-medium leading-6 text-gray-900 dark:text-white" id="modal-title">
                        Your Voting History
                    </h3>
                    <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
               
                <div className="max-h-96 overflow-y-auto pr-2">
                    {history.length > 0 ? (
                        <ul role="list" className="space-y-4">
                            {history.slice().reverse().map(item => (
                                <HistoryItem key={item.txHash} item={item} />
                            ))}
                        </ul>
                    ) : (
                        <p className="text-center text-gray-500 py-8">You haven't made any transactions yet in this session.</p>
                    )}
                </div>
            </div>
        </div>
    );
};
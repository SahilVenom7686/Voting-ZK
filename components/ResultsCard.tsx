import React from 'react';
import { VoteResult } from '../types';

interface ResultsCardProps {
    results: VoteResult[];
}

export const ResultsCard: React.FC<ResultsCardProps> = ({ results }) => {
    const totalVotes = results.reduce((sum, result) => sum + result.votes, 0);
    const winner = results.length > 0 ? results[0] : null;

    return (
        <div>
            <h3 className="text-2xl font-bold text-center mb-2 text-amber-600 dark:text-amber-300">Election Results</h3>
            <p className="text-center text-gray-600 dark:text-gray-400 mb-6">The reveal phase has ended. The final vote counts are in.</p>
            
            {totalVotes > 0 && winner && (
                 <div className="text-center bg-gray-100 dark:bg-gray-700/50 border border-amber-500/50 rounded-lg p-4 mb-6">
                    <p className="text-gray-600 dark:text-gray-300 text-sm">WINNER</p>
                    <p className="text-2xl font-bold text-amber-600 dark:text-amber-300">{winner.name}</p>
                    <p className="text-gray-500 dark:text-gray-400">{winner.votes} vote(s) out of {totalVotes}</p>
                </div>
            )}
            
            <div className="space-y-4">
                {results.length > 0 ? results.map((result, index) => {
                    const percentage = totalVotes > 0 ? (result.votes / totalVotes) * 100 : 0;
                    return (
                        <div key={result.candidateId}>
                            <div className="flex justify-between items-center mb-1">
                                <span className="font-bold text-gray-800 dark:text-white">{result.name}</span>
                                <span className="text-sm font-semibold text-gray-600 dark:text-gray-300">{result.votes} Vote(s)</span>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
                                <div 
                                    className={`h-4 rounded-full transition-all duration-1000 ease-out ${index === 0 ? 'bg-amber-500' : 'bg-indigo-500'}`}
                                    style={{ width: `${percentage}%` }}
                                ></div>
                            </div>
                        </div>
                    )
                }) : (
                    <p className="text-center text-gray-500">No votes were revealed, or results are still being tallied.</p>
                )}
            </div>
        </div>
    );
};
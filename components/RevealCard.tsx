import React, { useState } from 'react';
import { Candidate } from '../types';

interface RevealCardProps {
    candidates: Candidate[];
    onReveal: (candidateId: number, secret: string) => void;
    isLoading: boolean;
}

interface RevealFormErrors {
    candidate?: string;
    secret?: string;
}

const validateSecret = (secret: string): string | undefined => {
    if (!secret) return "Secret is required.";
    if (!/^0x[0-9a-fA-F]{32}$/.test(secret)) {
        return "Secret must be a 32-character hex string starting with '0x'.";
    }
    return undefined;
};

export const RevealCard: React.FC<RevealCardProps> = ({ candidates, onReveal, isLoading }) => {
    const [selectedCandidate, setSelectedCandidate] = useState<number | null>(null);
    const [secret, setSecret] = useState('');
    const [errors, setErrors] = useState<RevealFormErrors>({});

    const handleBlur = () => {
        setErrors(prev => ({ ...prev, secret: validateSecret(secret) }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const currentErrors = {
            secret: validateSecret(secret),
            candidate: selectedCandidate === null ? "Please select the candidate you originally voted for." : undefined
        };
        setErrors(currentErrors);

        if (Object.values(currentErrors).some(error => error !== undefined)) {
            return;
        }

        onReveal(selectedCandidate!, secret);
    };

    return (
        <div>
            <h3 className="text-2xl font-bold text-center mb-2 text-teal-600 dark:text-teal-300">Reveal Your Vote</h3>
            <p className="text-center text-gray-600 dark:text-gray-400 mb-6">The voting period is over. Reveal your vote to have it counted.</p>
            
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">1. Confirm Your Candidate</label>
                    {errors.candidate && <p className="text-xs text-red-500 mb-2">{errors.candidate}</p>}
                    <div className={`grid grid-cols-1 md:grid-cols-3 gap-4 p-1 rounded-lg ${errors.candidate ? 'ring-2 ring-red-500' : ''}`}>
                        {candidates.map(candidate => (
                            <button
                                type="button"
                                key={candidate.id}
                                onClick={() => {
                                    setSelectedCandidate(candidate.id);
                                    setErrors(prev => ({...prev, candidate: undefined}));
                                }}
                                className={`p-4 rounded-lg border-2 transition-all duration-200 text-left ${selectedCandidate === candidate.id ? 'bg-teal-100/50 dark:bg-teal-600/30 border-teal-500 ring-2 ring-teal-500' : 'bg-gray-100 dark:bg-gray-700/50 border-gray-300 dark:border-gray-600 hover:border-teal-500'}`}
                            >
                                <p className="font-bold text-lg text-gray-900 dark:text-white">{candidate.name}</p>
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                    <label htmlFor="secret" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">2. Enter Your Secret</label>
                    <input
                        id="secret"
                        type="text"
                        value={secret}
                        onChange={(e) => setSecret(e.target.value)}
                        onBlur={handleBlur}
                        placeholder="Enter the exact secret you used to commit"
                        required
                        aria-invalid={!!errors.secret}
                        aria-describedby="secret-error"
                        className={`w-full bg-gray-50 dark:bg-gray-900 border ${errors.secret ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'} rounded-md px-3 py-2 focus:ring-teal-500 focus:border-teal-500`}
                    />
                    {errors.secret && <p id="secret-error" className="text-xs text-red-500 mt-1">{errors.secret}</p>}
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">This must match the secret from the commit phase to be valid.</p>
                </div>
                
                <button 
                    type="submit" 
                    disabled={isLoading}
                    className="w-full bg-teal-600 hover:bg-teal-500 disabled:bg-gray-400 dark:disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-2"
                >
                    {isLoading ? (
                         <>
                          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Revealing...
                        </>
                    ) : 'Reveal Vote & Count It'}
                </button>
            </form>
        </div>
    );
};
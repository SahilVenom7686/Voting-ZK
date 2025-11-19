import React, { useState } from 'react';
import { Candidate } from '../types';

interface CommitCardProps {
    candidates: Candidate[];
    onCommit: (candidateId: number, secret: string, proof: string[]) => void;
    isLoading: boolean;
}

interface FormErrors {
    candidate?: string;
    secret?: string;
    proof?: string;
}

const validateSecret = (secret: string): string | undefined => {
    if (!secret) return "Secret is required.";
    if (!/^0x[0-9a-fA-F]{32}$/.test(secret)) {
        return "Secret must be a 32-character hex string starting with '0x'.";
    }
    return undefined;
};

const validateProof = (proof: string): string | undefined => {
    if (!proof) return "Merkle proof is required.";
    let parsedProof;
    try {
        parsedProof = JSON.parse(proof);
    } catch (e) {
        return "Invalid JSON format. Please provide a valid JSON array.";
    }
    
    if (!Array.isArray(parsedProof) || !parsedProof.every(item => typeof item === 'string' && /^0x[0-9a-fA-F]+$/.test(item))) {
        return "Proof must be an array of hexadecimal strings (e.g., [\"0x...\"]).";
    }

    return undefined;
};

export const CommitCard: React.FC<CommitCardProps> = ({ candidates, onCommit, isLoading }) => {
    const [selectedCandidate, setSelectedCandidate] = useState<number | null>(null);
    const [secret, setSecret] = useState('');
    const [proof, setProof] = useState<string>('["0x70997970C51812dc3A010C7d01b50e0d17dc79C8"]');
    const [errors, setErrors] = useState<FormErrors>({});
    const [showSecretHint, setShowSecretHint] = useState(false);

    const generateSecret = () => {
        const randomBytes = new Uint8Array(16);
        crypto.getRandomValues(randomBytes);
        const secretHex = Array.from(randomBytes).map(b => b.toString(16).padStart(2, '0')).join('');
        setSecret(`0x${secretHex}`);
        setErrors(prev => ({ ...prev, secret: undefined }));

        setShowSecretHint(true);
        setTimeout(() => setShowSecretHint(false), 4000);
    };
    
    const handleBlur = (fieldName: keyof Omit<FormErrors, 'candidate'>) => {
        if (fieldName === 'secret') {
            setErrors(prev => ({ ...prev, secret: validateSecret(secret)}));
        } else if (fieldName === 'proof') {
            setErrors(prev => ({...prev, proof: validateProof(proof)}));
        }
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const currentErrors = {
            secret: validateSecret(secret),
            proof: validateProof(proof),
            candidate: selectedCandidate === null ? "Please select a candidate before committing." : undefined,
        };
        setErrors(currentErrors);
        
        if (Object.values(currentErrors).some(error => error !== undefined)) {
            return;
        }
        
        onCommit(selectedCandidate!, secret, JSON.parse(proof));
    };
    
    return (
        <div>
            <h3 className="text-2xl font-bold text-center mb-2 text-indigo-600 dark:text-indigo-300">Commit Your Vote</h3>
            <p className="text-center text-gray-600 dark:text-gray-400 mb-6">Cast your vote securely. Your choice will remain hidden until the reveal phase.</p>
            
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">1. Select a Candidate</label>
                    {errors.candidate && <p className="text-xs text-red-500 mb-2">{errors.candidate}</p>}
                    <div className={`grid grid-cols-1 md:grid-cols-3 gap-4 p-1 rounded-lg ${errors.candidate ? 'ring-2 ring-red-500' : ''}`}>
                        {candidates.map(candidate => (
                            <button
                                type="button"
                                key={candidate.id}
                                onClick={() => {
                                    setSelectedCandidate(candidate.id);
                                    setErrors(prev => ({ ...prev, candidate: undefined }));
                                }}
                                className={`p-4 rounded-lg border-2 transition-all duration-200 text-left ${selectedCandidate === candidate.id ? 'bg-indigo-100/50 dark:bg-indigo-600/30 border-indigo-500 ring-2 ring-indigo-500' : 'bg-gray-100 dark:bg-gray-700/50 border-gray-300 dark:border-gray-600 hover:border-indigo-500'}`}
                            >
                                <p className="font-bold text-lg text-gray-900 dark:text-white">{candidate.name}</p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">{candidate.slogan}</p>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="relative">
                    <label htmlFor="secret" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">2. Create Your Secret</label>
                    <div className="flex gap-2">
                        <input
                            id="secret"
                            type="text"
                            value={secret}
                            onChange={(e) => setSecret(e.target.value)}
                            onBlur={() => handleBlur('secret')}
                            placeholder="e.g., 0x1a2b3c..."
                            required
                            aria-invalid={!!errors.secret}
                            aria-describedby="secret-error"
                            className={`flex-grow bg-gray-50 dark:bg-gray-900 border ${errors.secret ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'} rounded-md px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500`}
                        />
                        <button type="button" onClick={generateSecret} className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white font-semibold rounded-lg transition-colors">
                            Generate
                        </button>
                    </div>
                     {errors.secret && <p id="secret-error" className="text-xs text-red-500 mt-1">{errors.secret}</p>}
                     {showSecretHint && (
                        <div className="mt-2 bg-indigo-100 dark:bg-indigo-900/50 border border-indigo-300 dark:border-indigo-700 text-indigo-800 dark:text-indigo-200 text-xs rounded-md p-2">
                            Secret generated! Please copy and save it. You will need it for the reveal phase.
                        </div>
                    )}
                     <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">This secret is crucial for the reveal phase. Store it securely.</p>
                </div>
                 <div>
                    <label htmlFor="proof" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">3. Provide Merkle Proof (Whitelist)</label>
                     <input
                        id="proof"
                        type="text"
                        value={proof}
                        onChange={(e) => setProof(e.target.value)}
                        onBlur={() => handleBlur('proof')}
                        placeholder='["0x..."]'
                        required
                        aria-invalid={!!errors.proof}
                        aria-describedby="proof-error"
                        className={`w-full bg-gray-50 dark:bg-gray-900 border ${errors.proof ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'} rounded-md px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500 font-mono text-sm`}
                    />
                    {errors.proof && <p id="proof-error" className="text-xs text-red-500 mt-1">{errors.proof}</p>}
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">This proves you are on the list of eligible voters. For this demo, a mock value is provided.</p>
                </div>

                <button 
                    type="submit" 
                    disabled={isLoading}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-400 dark:disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-2"
                >
                    {isLoading ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Committing...
                        </>
                    ) : 'Commit Vote'}
                </button>
            </form>
        </div>
    );
};
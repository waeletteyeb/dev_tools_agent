import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface ErrorStateProps {
    error: string;
    onRetry: () => void;
}

/**
 * ErrorState - Minimalist Premium Design
 */
export const ErrorState: React.FC<ErrorStateProps> = ({ error, onRetry }) => {
    return (
        <div className="py-16 text-center animate-fade-in">
            <div className="card inline-block p-8 max-w-md">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-red-500/10 mb-4">
                    <AlertCircle className="w-5 h-5 text-red-400" />
                </div>
                <h3 className="text-title text-white mb-2">Something went wrong</h3>
                <p className="text-body text-sm mb-6">{error}</p>
                <button onClick={onRetry} className="btn-primary">
                    <RefreshCw className="w-4 h-4" />
                    <span>Try again</span>
                </button>
            </div>
        </div>
    );
};

import React from 'react';
import { Search } from 'lucide-react';

/**
 * EmptyState - Minimalist Premium Design
 */
export const EmptyState: React.FC = () => {
    return (
        <div className="py-20 text-center animate-fade-in">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-zinc-800/50 mb-6">
                <Search className="w-5 h-5 text-zinc-500" />
            </div>
            <h2 className="text-title text-white mb-2">Discover Developer Tools</h2>
            <p className="text-body max-w-md mx-auto mb-8">
                Search for any category of tools and get AI-powered analysis with pricing,
                tech stack, and recommendations.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
                {['vector database', 'API framework', 'serverless', 'headless CMS'].map((term) => (
                    <span key={term} className="badge">{term}</span>
                ))}
            </div>
        </div>
    );
};

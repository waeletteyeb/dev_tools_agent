import React from 'react';
import { Loader2 } from 'lucide-react';

/**
 * LoadingState - Minimalist Premium Design
 */
export const LoadingState: React.FC = () => {
    return (
        <div className="py-16 animate-fade-in">
            <div className="flex flex-col items-center gap-4 mb-10">
                <Loader2 className="w-6 h-6 text-zinc-500 animate-spin" />
                <p className="text-body">Analyzing tools...</p>
            </div>

            {/* Skeleton cards */}
            <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="card p-5" style={{ animationDelay: `${i * 100}ms` }}>
                        <div className="flex items-start gap-4">
                            <div className="flex-1 space-y-3">
                                <div className="skeleton h-5 w-32" />
                                <div className="skeleton h-3 w-48" />
                                <div className="flex gap-2">
                                    <div className="skeleton h-6 w-16 rounded-md" />
                                    <div className="skeleton h-6 w-20 rounded-md" />
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

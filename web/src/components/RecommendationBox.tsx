import React from 'react';
import { Sparkles } from 'lucide-react';

interface RecommendationBoxProps {
    recommendation: string;
}

/**
 * RecommendationBox - Minimalist Premium Design
 */
export const RecommendationBox: React.FC<RecommendationBoxProps> = ({ recommendation }) => {
    // Format **bold** text
    const formatText = (text: string) => {
        const parts = text.split(/(\*\*[^*]+\*\*)/g);
        return parts.map((part, index) => {
            if (part.startsWith('**') && part.endsWith('**')) {
                return <strong key={index} className="text-white font-medium">{part.slice(2, -2)}</strong>;
            }
            return part;
        });
    };

    return (
        <div className="recommendation-box mt-6 animate-fade-in">
            <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-4 h-4 text-violet-400" />
                <span className="text-sm font-medium text-violet-300">AI Recommendation</span>
            </div>
            <p className="text-body leading-relaxed">
                {formatText(recommendation)}
            </p>
        </div>
    );
};

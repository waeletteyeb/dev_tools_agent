import React, { useState } from 'react';
import {
    Globe, ExternalLink, Copy, Check, ChevronDown
} from 'lucide-react';
import type { Tool } from '../types';

interface ToolCardProps {
    tool: Tool;
    index: number;
}

/**
 * ToolCard - Minimalist Premium Design
 */
export const ToolCard: React.FC<ToolCardProps> = ({ tool, index }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [copied, setCopied] = useState(false);

    const handleCopy = async (e: React.MouseEvent) => {
        e.stopPropagation();
        await navigator.clipboard.writeText(tool.website);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div
            className="card p-5 cursor-pointer animate-fade-in"
            style={{ animationDelay: `${index * 50}ms`, opacity: 0 }}
            onClick={() => setIsExpanded(!isExpanded)}
        >
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
                <div>
                    <h3 className="text-title text-white mb-1">{tool.name}</h3>
                    <div className="flex items-center gap-2 text-caption">
                        <Globe className="w-3 h-3" />
                        <span className="truncate max-w-[200px]">{tool.website.replace(/^https?:\/\//, '')}</span>
                        <button onClick={handleCopy} className="p-1 hover:text-white transition-colors">
                            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        </button>
                        <a
                            href={tool.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="p-1 hover:text-white transition-colors"
                        >
                            <ExternalLink className="w-3 h-3" />
                        </a>
                    </div>
                </div>
                <ChevronDown className={`w-4 h-4 text-zinc-500 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
            </div>

            {/* Quick Info */}
            <div className="flex flex-wrap gap-2 mb-3">
                {tool.pricing && (
                    <span className="badge">{tool.pricing}</span>
                )}
                {tool.openSource !== null && (
                    <span className={`badge ${tool.openSource ? 'badge-accent' : ''}`}>
                        {tool.openSource ? 'Open Source' : 'Proprietary'}
                    </span>
                )}
                {tool.hasApi && (
                    <span className="badge">API Available</span>
                )}
            </div>

            {/* Description */}
            {tool.description && (
                <p className="text-body text-sm leading-relaxed line-clamp-2">
                    {tool.description}
                </p>
            )}

            {/* Expanded Content */}
            {isExpanded && (
                <div className="mt-4 pt-4 border-t border-zinc-800/50 space-y-4 animate-fade-in">
                    {/* Tech Stack */}
                    {tool.techStack.length > 0 && (
                        <div>
                            <p className="text-caption text-xs uppercase tracking-wide mb-2">Tech Stack</p>
                            <div className="flex flex-wrap gap-1.5">
                                {tool.techStack.map((tech, i) => (
                                    <span key={i} className="badge text-xs">{tech}</span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Languages */}
                    {tool.languageSupport.length > 0 && (
                        <div>
                            <p className="text-caption text-xs uppercase tracking-wide mb-2">Languages</p>
                            <div className="flex flex-wrap gap-1.5">
                                {tool.languageSupport.map((lang, i) => (
                                    <span key={i} className="badge text-xs">{lang}</span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Integrations */}
                    {tool.integrations.length > 0 && (
                        <div>
                            <p className="text-caption text-xs uppercase tracking-wide mb-2">Integrations</p>
                            <div className="flex flex-wrap gap-1.5">
                                {tool.integrations.map((item, i) => (
                                    <span key={i} className="badge text-xs">{item}</span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

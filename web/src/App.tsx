import { useState, useCallback } from 'react';
import { X } from 'lucide-react';
import {
  SearchBar,
  ToolCard,
  RecommendationBox,
  LoadingState,
  EmptyState,
  ErrorState,
  Background
} from './components';
import type { SearchState, SearchResponse } from './types';
// Using real API - switch to searchToolsMock for offline testing
import { searchTools } from './services/api';
import './index.css';

/**
 * Developer Tools Research Agent
 * Minimalist Premium UI
 */
function App() {
  const [state, setState] = useState<SearchState>({
    status: 'idle',
    query: '',
    data: null,
    error: null
  });

  const handleSearch = useCallback(async (query: string) => {
    setState(prev => ({ ...prev, status: 'loading', query, error: null }));

    try {
      const data: SearchResponse = await searchTools(query);
      setState(prev => ({ ...prev, status: 'success', data }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        status: 'error',
        error: error instanceof Error ? error.message : 'An error occurred'
      }));
    }
  }, []);

  const handleRetry = useCallback(() => {
    if (state.query) handleSearch(state.query);
  }, [state.query, handleSearch]);

  const handleClear = useCallback(() => {
    setState({ status: 'idle', query: '', data: null, error: null });
  }, []);

  return (
    <div className="min-h-screen relative">
      <Background />
      <div className="container py-16 relative z-10">
        {/* Header */}
        <header className="text-center mb-12">
          <h1 className="text-display text-white mb-2">
            Dev Tools Agent
          </h1>
          <p className="text-body">
            AI-powered developer tools research
          </p>
        </header>

        {/* Search */}
        <div className="mb-12">
          <SearchBar
            onSearch={handleSearch}
            isLoading={state.status === 'loading'}
          />
        </div>

        {/* Content */}
        <main>
          {state.status === 'idle' && <EmptyState />}
          {state.status === 'loading' && <LoadingState />}
          {state.status === 'error' && state.error && (
            <ErrorState error={state.error} onRetry={handleRetry} />
          )}

          {state.status === 'success' && state.data && (
            <div className="animate-fade-in">
              {/* Results header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-caption">
                    {state.data.tools.length} results for
                  </p>
                  <h2 className="text-title text-white">{state.query}</h2>
                </div>
                <button onClick={handleClear} className="btn-secondary">
                  <X className="w-3 h-3" />
                  <span>Clear</span>
                </button>
              </div>

              {/* Tool cards */}
              <div className="space-y-3">
                {state.data.tools.map((tool, index) => (
                  <ToolCard key={`${tool.name}-${index}`} tool={tool} index={index} />
                ))}
              </div>

              {/* Recommendation */}
              {state.data.recommendation && (
                <RecommendationBox recommendation={state.data.recommendation} />
              )}
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="mt-16 pt-8 border-t border-zinc-800/50 text-center">
          <p className="text-caption">
            Powered by <span className="text-violet-400">Groq</span> · <span className="text-blue-400">Firecrawl</span> · <span className="text-emerald-400">LangGraph</span>
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;

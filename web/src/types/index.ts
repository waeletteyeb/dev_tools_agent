// Type definitions for the Developer Tools Research Agent API

export interface Tool {
    name: string;
    website: string;
    pricing: string | null;
    openSource: boolean | null;
    techStack: string[];
    languageSupport: string[];
    hasApi: boolean | null;
    integrations: string[];
    description: string | null;
}

export interface SearchResponse {
    tools: Tool[];
    recommendation: string | null;
}

export interface SearchState {
    status: 'idle' | 'loading' | 'success' | 'error';
    query: string;
    data: SearchResponse | null;
    error: string | null;
}

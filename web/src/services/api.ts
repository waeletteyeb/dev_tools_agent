import type { SearchResponse } from '../types';

// ============================================================================
// API SERVICE FOR DEVELOPER TOOLS RESEARCH AGENT
// ============================================================================
// 
// TODO: Replace the BASE_URL with your actual backend API endpoint
// The backend should accept POST requests with { query: string }
// and return the SearchResponse format defined in types/index.ts
//
// ============================================================================

const BASE_URL = 'http://localhost:8000/api'; // TODO: Update with your actual backend URL

/**
 * Search for developer tools using the AI-powered research agent
 * 
 * @param query - The search query (e.g., "best vector database", "API frameworks")
 * @returns Promise<SearchResponse> - List of tools with AI recommendation
 */
export async function searchTools(query: string): Promise<SearchResponse> {
    try {
        const response = await fetch(`${BASE_URL}/search`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ query }),
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        return data as SearchResponse;
    } catch (error) {
        // Re-throw with more context
        if (error instanceof Error) {
            throw new Error(`Failed to search tools: ${error.message}`);
        }
        throw new Error('An unexpected error occurred while searching');
    }
}

// ============================================================================
// MOCK DATA FOR DEVELOPMENT/TESTING
// ============================================================================
// Use this mock function while developing the frontend without a backend
// Comment out when connecting to actual backend

export async function searchToolsMock(query: string): Promise<SearchResponse> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Mock response based on query
    return {
        tools: [
            {
                name: "Pinecone",
                website: "https://www.pinecone.io",
                pricing: "Freemium",
                openSource: false,
                techStack: ["Python", "Node.js", "REST API", "gRPC"],
                languageSupport: ["Python", "JavaScript", "Go", "Rust"],
                hasApi: true,
                integrations: ["LangChain", "OpenAI", "Hugging Face", "AWS"],
                description: "A managed vector database optimized for machine learning applications and semantic search."
            },
            {
                name: "Weaviate",
                website: "https://weaviate.io",
                pricing: "Free (Self-hosted) / Paid (Cloud)",
                openSource: true,
                techStack: ["Go", "GraphQL", "REST API", "Docker"],
                languageSupport: ["Python", "JavaScript", "Go", "Java"],
                hasApi: true,
                integrations: ["OpenAI", "Cohere", "Hugging Face", "Kubernetes"],
                description: "An open-source vector search engine with built-in ML model integration for semantic search."
            },
            {
                name: "Qdrant",
                website: "https://qdrant.tech",
                pricing: "Free (Open Source) / Paid (Cloud)",
                openSource: true,
                techStack: ["Rust", "REST API", "gRPC", "Docker"],
                languageSupport: ["Python", "JavaScript", "Rust", "Go"],
                hasApi: true,
                integrations: ["LangChain", "LlamaIndex", "FastAPI", "Docker"],
                description: "High-performance vector similarity search engine written in Rust with focus on speed and reliability."
            },
            {
                name: "ChromaDB",
                website: "https://www.trychroma.com",
                pricing: "Free (Open Source)",
                openSource: true,
                techStack: ["Python", "REST API", "DuckDB", "ClickHouse"],
                languageSupport: ["Python", "JavaScript"],
                hasApi: true,
                integrations: ["LangChain", "LlamaIndex", "OpenAI"],
                description: "The AI-native open-source embedding database designed for LLM applications."
            }
        ],
        recommendation: `For "${query}", I recommend **Qdrant** as the best overall choice due to its excellent performance (written in Rust), open-source nature, and comprehensive language support. It offers both self-hosted and cloud options, making it flexible for different team sizes. Key technical advantage: blazing-fast similarity search with minimal memory footprint. If you need a fully managed solution and don't mind vendor lock-in, **Pinecone** offers the smoothest developer experience.`
    };
}

"""
FastAPI Backend for Developer Tools Research Agent

This server provides a REST API that connects the React frontend
with the Python-based AI research agent.

Run with: uv run uvicorn api:app --reload --port 8000
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Import the workflow
from src.workflow import Workflow

# Initialize FastAPI app
app = FastAPI(
    title="Developer Tools Research Agent API",
    description="AI-powered developer tools discovery and analysis",
    version="1.0.0"
)

# Configure CORS for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",  # Vite dev server
        "http://localhost:3000",  # Alternative port
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize workflow (singleton)
workflow = None

def get_workflow():
    global workflow
    if workflow is None:
        workflow = Workflow()
    return workflow


# ============================================================================
# Request/Response Models
# ============================================================================

class SearchRequest(BaseModel):
    """Request body for search endpoint"""
    query: str


class Tool(BaseModel):
    """Tool information returned to frontend"""
    name: str
    website: str
    pricing: Optional[str] = None
    openSource: Optional[bool] = None
    techStack: List[str] = []
    languageSupport: List[str] = []
    hasApi: Optional[bool] = None
    integrations: List[str] = []
    description: Optional[str] = None


class SearchResponse(BaseModel):
    """Response body for search endpoint"""
    tools: List[Tool]
    recommendation: Optional[str] = None


# ============================================================================
# API Endpoints
# ============================================================================

@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "status": "online",
        "service": "Developer Tools Research Agent",
        "version": "1.0.0"
    }


@app.get("/health")
async def health_check():
    """Health check for monitoring"""
    return {"status": "healthy"}


@app.post("/api/search", response_model=SearchResponse)
async def search_tools(request: SearchRequest):
    """
    Search for developer tools based on a query.
    
    This endpoint:
    1. Searches for articles about the query
    2. Extracts tool names using AI
    3. Researches each tool's website
    4. Analyzes pricing, tech stack, API availability, etc.
    5. Returns structured data with AI recommendations
    """
    if not request.query or not request.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty")
    
    try:
        # Get workflow instance
        wf = get_workflow()
        
        # Run the research workflow
        print(f"🔍 API: Searching for '{request.query}'...")
        result = wf.run(request.query.strip())
        
        # Transform CompanyInfo objects to Tool format for frontend
        tools = []
        for company in result.companies:
            tool = Tool(
                name=company.name,
                website=company.website,
                pricing=company.pricing_model,
                openSource=company.is_open_source,
                techStack=company.tech_stack or [],
                languageSupport=company.language_support or [],
                hasApi=company.api_available,
                integrations=company.integration_capabilities or [],
                description=company.description if company.description != "Analysis failed" else None
            )
            tools.append(tool)
        
        # Build response
        response = SearchResponse(
            tools=tools,
            recommendation=result.analysis
        )
        
        print(f"✅ API: Found {len(tools)} tools for '{request.query}'")
        return response
        
    except Exception as e:
        print(f"❌ API Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# ============================================================================
# Run server (for development)
# ============================================================================

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)

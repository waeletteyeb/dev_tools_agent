# Developer Tools Research Agent

An AI-powered application that researches, extracts, and analyzes developer tools based on natural language queries. It uses **LangGraph** to orchestrate a research workflow, **Firecrawl** to gather real-time data from the web, and **Groq** (Llama 3) for rapid analysis.

## Features

- **Intelligent Tool Discovery**: Uses AI to find relevant tools from a simple description (e.g., "best database for mobile apps").
- **Automated Research**: Crawls official documentation and pricing pages to extract technical details.
- **Deep Analysis**: Breaks down tools by:
  - Pricing models
  - Open source status
  - Tech stack & Language support
  - API availability
  - Integrations
- **Modern UI**: A clean, responsive React interface to view side-by-side comparisons and AI recommendations.

## Tech Stack

### Backend
- **Python**: Core logic and API.
- **FastAPI**: REST API server.
- **LangGraph**: Workflow orchestration for the AI agent.
- **Firecrawl**: Web scraping and search.
- **Groq**: High-speed LLM inference (Llama 3.1).
- **uv**: Python package management.

### Frontend
- **React**: UI library.
- **Vite**: Build tool and dev server.
- **Tailwind CSS**: Styling.
- **TypeScript**: Type safety.

## Prerequisites

- **Python 3.13+**
- **Node.js**: v18 or higher.
- **uv**: Extremely fast Python package installer and resolver. [Install uv](https://github.com/astral-sh/uv).
- **API Keys**:
  - [Groq API Key](https://console.groq.com/)
  - [Firecrawl API Key](https://www.firecrawl.dev/)

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/advanced-agent.git
cd advanced-agent
```

### 2. Backend Setup

1.  **Configure Environment Variables**:
    Create a `.env` file in the root directory and add your API keys:

    ```bash
    # .env
    GROQ_API_KEY=your_groq_api_key_here
    FIRECRAWL_API_KEY=your_firecrawl_api_key_here
    ```

2.  **Install Dependencies & Run**:
    Using `uv` is recommended for managing dependencies.

    ```bash
    # Install dependencies and start the server
    uv run uvicorn api:app --reload --port 8000
    ```

    The API will be available at `http://localhost:8000`.

### 3. Frontend Setup

1.  **Navigate to the web directory**:
    ```bash
    cd web
    ```

2.  **Install Dependencies**:
    ```bash
    npm install
    ```

3.  **Run the Development Server**:
    ```bash
    npm run dev
    ```

    The application will be running at `http://localhost:5173`.

## Usage

1. Open the web app in your browser (usually `http://localhost:5173`).
2. Enter a query in the search bar (e.g., "monitoring tools for kubernetes").
3. The agent will:
   - Search for top tools.
   - Visit their websites to scrape detailed info.
   - Present a structured comparison card for each tool.
   - Provide an AI-synthesized recommendation.

## License

MIT

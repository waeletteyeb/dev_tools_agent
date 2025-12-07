from typing import Dict, Any
import os
from langgraph.graph import StateGraph, END
from langchain_groq import ChatGroq
from langchain_core.messages import HumanMessage, SystemMessage
from .models import ResearchState, CompanyInfo, CompanyAnalysis
from .firecrawl import FirecrawlService
from .prompts import DeveloperToolsPrompts


class Workflow:
    def __init__(self):
        # Validate API key
        api_key = os.getenv("GROQ_API_KEY")
        if not api_key:
            raise ValueError("Missing GROQ_API_KEY environment variable. Please set it in your .env file.")
        
        self.firecrawl = FirecrawlService()
        self.llm = ChatGroq(
            model="llama-3.1-8b-instant",
            temperature=0.1,
            api_key=api_key
        )
        self.prompts = DeveloperToolsPrompts()
        self.workflow = self._build_workflow()

    def _build_workflow(self):
        graph = StateGraph(ResearchState)
        graph.add_node("extract_tools", self._extract_tools_step)
        graph.add_node("research", self._research_step)
        graph.add_node("analyze", self._analyze_step)
        graph.set_entry_point("extract_tools")
        graph.add_edge("extract_tools", "research")
        graph.add_edge("research", "analyze")
        graph.add_edge("analyze", END)
        return graph.compile()

    def _extract_tools_step(self, state: ResearchState) -> Dict[str, Any]:
        print(f"🔍 Finding articles about: {state.query}")

        article_query = f"{state.query} tools comparison best alternatives"
        search_results = self.firecrawl.search_companies(article_query, num_results=3)

        all_content = ""
        for result in search_results.data:
            url = result.get("url", "")
            scraped = self.firecrawl.scrape_company_pages(url)
            if scraped:
                all_content += scraped.markdown[:1500] + "\n\n"

        if not all_content.strip():
            print("⚠️ No content scraped, using search results metadata")
            all_content = "\n".join([
                result.get("markdown", "")[:500] 
                for result in search_results.data
            ])

        messages = [
            SystemMessage(content=self.prompts.TOOL_EXTRACTION_SYSTEM),
            HumanMessage(content=self.prompts.tool_extraction_user(state.query, all_content))
        ]

        try:
            print("📤 Sending request to LLM for tool extraction...")
            response = self.llm.invoke(messages)
            print(f"📥 Received response: {len(response.content)} characters")
            
            if not response.content or not response.content.strip():
                print("⚠️ Empty response from LLM, returning empty list")
                return {"extracted_tools": []}
            
            tool_names = [
                name.strip()
                for name in response.content.strip().split("\n")
                if name.strip()
            ]
            print(f"✅ Extracted tools: {', '.join(tool_names[:5])}")
            return {"extracted_tools": tool_names}
        except Exception as e:
            print(f"❌ Error in tool extraction: {e}")
            import traceback
            traceback.print_exc()
            return {"extracted_tools": []}

    def _analyze_company_content(self, company_name: str, content: str) -> CompanyAnalysis:
        import json
        
        # Add JSON formatting instruction to the prompt
        json_prompt = self.prompts.tool_analysis_user(company_name, content)
        json_prompt += "\n\nRespond ONLY with valid JSON in this exact format:\n"
        json_prompt += '{"pricing_model": "...", "is_open_source": true/false/null, "tech_stack": [...], '
        json_prompt += '"description": "...", "api_available": true/false/null, "language_support": [...], '
        json_prompt += '"integration_capabilities": [...]}'

        messages = [
            SystemMessage(content=self.prompts.TOOL_ANALYSIS_SYSTEM + "\nYou must respond with valid JSON only."),
            HumanMessage(content=json_prompt)
        ]

        try:
            response = self.llm.invoke(messages)
            # Parse the JSON response
            json_str = response.content.strip()
            # Remove markdown code blocks if present
            if json_str.startswith("```"):
                json_str = json_str.split("```")[1]
                if json_str.startswith("json"):
                    json_str = json_str[4:]
                json_str = json_str.strip()
            
            data = json.loads(json_str)
            return CompanyAnalysis(**data)
        except Exception as e:
            print(f"Error analyzing {company_name}: {e}")
            return CompanyAnalysis(
                pricing_model="Unknown",
                is_open_source=None,
                tech_stack=[],
                description="Analysis failed",
                api_available=None,
                language_support=[],
                integration_capabilities=[],
            )


    def _research_step(self, state: ResearchState) -> Dict[str, Any]:
        extracted_tools = getattr(state, "extracted_tools", [])

        if not extracted_tools:
            print("⚠️ No extracted tools found, falling back to direct search")
            search_results = self.firecrawl.search_companies(state.query, num_results=4)
            tool_names = [
                result.get("metadata", {}).get("title", "Unknown")
                for result in search_results.data
                if result.get("metadata", {}).get("title")
            ]
            if not tool_names:
                print("⚠️ No tools found from search, returning empty")
                return {"companies": []}
        else:
            tool_names = extracted_tools[:4]

        print(f"🔬 Researching specific tools: {', '.join(tool_names)}")

        companies = []
        for tool_name in tool_names:
            try:
                tool_search_results = self.firecrawl.search_companies(tool_name + " official site", num_results=1)

                if tool_search_results and tool_search_results.data and len(tool_search_results.data) > 0:
                    result = tool_search_results.data[0]
                    url = result.get("url", "")
                    
                    if not url:
                        print(f"⚠️ No URL found for {tool_name}, skipping")
                        continue

                    company = CompanyInfo(
                        name=tool_name,
                        description=result.get("markdown", ""),
                        website=url,
                        tech_stack=[],
                        competitors=[]
                    )

                    scraped = self.firecrawl.scrape_company_pages(url)
                    if scraped and hasattr(scraped, 'markdown'):
                        content = scraped.markdown
                        analysis = self._analyze_company_content(company.name, content)

                        company.pricing_model = analysis.pricing_model
                        company.is_open_source = analysis.is_open_source
                        company.tech_stack = analysis.tech_stack
                        company.description = analysis.description
                        company.api_available = analysis.api_available
                        company.language_support = analysis.language_support
                        company.integration_capabilities = analysis.integration_capabilities

                    companies.append(company)
                else:
                    print(f"⚠️ No search results for {tool_name}")
            except Exception as e:
                print(f"❌ Error researching {tool_name}: {e}")
                continue

        return {"companies": companies}

    def _analyze_step(self, state: ResearchState) -> Dict[str, Any]:
        print("📝 Generating recommendations...")

        company_data = ", ".join([
            company.json() for company in state.companies
        ])

        messages = [
            SystemMessage(content=self.prompts.RECOMMENDATIONS_SYSTEM),
            HumanMessage(content=self.prompts.recommendations_user(state.query, company_data))
        ]

        try:
            print("📤 Sending request to LLM for recommendations...")
            response = self.llm.invoke(messages)
            print(f"📥 Received response: {len(response.content)} characters")
            
            if not response.content or not response.content.strip():
                print("⚠️ Empty response from LLM for recommendations")
                return {"analysis": "Unable to generate recommendations at this time."}
                
            return {"analysis": response.content}
        except Exception as e:
            print(f"❌ Error generating recommendations: {e}")
            import traceback
            traceback.print_exc()
            return {"analysis": f"Error: {str(e)}"}

    def run(self, query: str) -> ResearchState:
        initial_state = ResearchState(query=query)
        final_state = self.workflow.invoke(initial_state)
        return ResearchState(**final_state)

import { checkAgentLimit } from "../config/agentLimit.js"
import { searchTool } from "../config/tavily.js"
import { deductCredits } from "../utils/deductCredits.js"
export const searchAgent = async (state) => {
    try {
        await checkAgentLimit(state.userId, "search")
        const results = await searchTool.invoke({
            query: state.prompt
        })
        await deductCredits(state.userId, "search")
        console.log(results)
        const resultCount = Array.isArray(results?.results) ? results.results.length : (Array.isArray(results) ? results.length : 0)
        const traceEntry = {
            timestamp: new Date().toISOString(),
            agentName: "search",
            agent: "search",
            action: `Executed web search via Tavily (${resultCount} results)`,
            reasoning: `Queried live web search index for up-to-date context on '${state.prompt}' before synthesis.`,
            model: "tavily-search"
        }
        return {
            ...state,
            searchResults: results,
            images: results.images,
            agentTrace: [traceEntry]
        }
    } catch (error) {
        console.log(error)
        return {
            ...state,
            searchResults: [],
            images: [],
            aiResponse: error?.data?.message || "failed to search",
            agentTrace: []
        }
    }
}
import { AIMessage, HumanMessage, SystemMessage } from "@langchain/core/messages"
import { getModel } from "../config/llmModels.js"
import { getMemory } from "../config/memory.js"
import { deductCredits } from "../utils/deductCredits.js"
import { checkAgentLimit } from "../config/agentLimit.js"

export const chatAgent = async (state) => {

   

    try {

        await checkAgentLimit(state.userId,"chat")

         const llm = await getModel("chat")

    const history = await getMemory(state.conversationId)

   const searchContext=state.searchResults?`
   Web Search Results:

${JSON.stringify(state.searchResults)}

Answer the user using only the above search results.
`:""


    const systemPrompt = `
    You are CortexAI, an intelligent AI assistant.


    ${searchContext}

    If searchContext exists:

- Use search results to answer.
- Do not mention internal tools.

    CRITICAL RESPONSE INSTRUCTION:
    You MUST output strictly a single valid JSON object containing exactly two keys: "reasoning" and "finalResponse".
    Do not output any introductory or concluding text outside of the JSON object.

    JSON Schema:
    {
      "reasoning": "Step-by-step internal explanation detailing WHY you are providing this specific response, your decision-making process, and key context evaluated.",
      "finalResponse": "The complete markdown formatted answer for the user."
    }

    Formatting rules for finalResponse:
- For simple questions, greetings, and short queries, respond naturally in plain text.
- For technical, educational, coding, or detailed topics, use clean Markdown.
- Use # for titles and ## for sections.
- Leave a blank line after headings.
- Use bullet points for lists.
- Use numbered lists for steps.
- Use fenced code blocks with language tags for code.
- Keep paragraphs short and readable.
- Never write headings and content on the same line.
- Never generate large walls of text.
`
    const messages = [
        new SystemMessage(systemPrompt)
    ]

    history.forEach(msg => {
        if (msg.role == "user") {
            messages.push(new HumanMessage(msg.content))
        }
        if (msg.role == "assistant") {
            messages.push(new AIMessage(msg.content))
        }
    });

    messages.push(new HumanMessage(state.prompt))

    const response = await llm.invoke(messages)
    await deductCredits(state.userId,"chat")
   
    let reasoning = "Analyzed prompt requirements and context to generate an optimal response."
    let finalResponse = typeof response.content === "string" ? response.content : JSON.stringify(response.content)

    try {
        let cleanedContent = finalResponse.trim()
        if (cleanedContent.startsWith("```json")) {
            cleanedContent = cleanedContent.replace(/^```json\s*/, "").replace(/\s*```$/, "")
        } else if (cleanedContent.startsWith("```")) {
            cleanedContent = cleanedContent.replace(/^```\s*/, "").replace(/\s*```$/, "")
        }
        const parsed = JSON.parse(cleanedContent)
        if (parsed && parsed.reasoning) reasoning = parsed.reasoning
        if (parsed && parsed.finalResponse) finalResponse = parsed.finalResponse
    } catch (parseError) {
        console.warn("Chat agent failed to parse LLM JSON output, using raw response fallback:", parseError)
    }

    const traceEntry = {
        timestamp: new Date().toISOString(),
        agentName: "chat",
        agent: "chat",
        action: "Synthesized Conversational Output",
        reasoning: reasoning,
        model: "gemini-2.5-flash"
    }

    return {
        ...state,
        aiResponse: finalResponse,
        agentTrace: [traceEntry]
    }
    } catch (error) {
        console.log(error)
         return {
            ...state,
            aiResponse:error?.data?.message || "failed to generate chat",
            agentTrace:[]
        }
    }
}
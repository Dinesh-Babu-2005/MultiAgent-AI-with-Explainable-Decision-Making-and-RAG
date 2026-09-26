import { getModel } from "../config/llmModels.js"

export const router = async (state) => {
  const timestamp = new Date().toISOString()

  if (state.agent && state.agent !== "auto") {
    const traceEntry = {
      timestamp,
      agentName: "router",
      agent: "router",
      action: `Routed request to '${state.agent}' agent based on manual mode selection`,
      reasoning: `User explicitly selected execution agent as '${state.agent}'. Skipping dynamic classification.`,
      model: "system-router"
    }
    return {
      ...state,
      agent: state.agent,
      agentTrace: [traceEntry]
    }
  }

  if (state.file) {
    if (state.file.mimetype === "application/pdf") {
      const traceEntry = {
        timestamp,
        agentName: "router",
        agent: "router",
        action: "Detected PDF attachment -> Routed to pdfRag agent",
        reasoning: `Uploaded file '${state.file.originalname || "document.pdf"}' is a PDF. Directed to pdfRag for chunking, vector embedding, and Qdrant similarity retrieval.`,
        model: "file-router"
      }
      return {
        ...state,
        agent: "pdfRag",
        agentTrace: [traceEntry]
      }
    }

    if (state.file.mimetype.startsWith("image/")) {
      const traceEntry = {
        timestamp,
        agentName: "router",
        agent: "router",
        action: `Detected image attachment -> Routed to imageAnalyzer agent`,
        reasoning: `Uploaded file is an image (${state.file.mimetype}). Directed to imageAnalyzer for multimodal vision processing.`,
        model: "file-router"
      }
      return {
        ...state,
        agent: "imageAnalyzer",
        agentTrace: [traceEntry]
      }
    }
  }

  const llm = await getModel("router")
  const prompt = `You are an agent router.

Available agents:

- chat
- search
- coding
- pdf
- ppt
- vision 

Rules:

chat:
General conversation,
explanations,
learning,
questions.

search:
Current events,
latest information,
news,
recent developments,
internet lookup.

coding:
Generate code,
debug code,
build projects,
architecture,
API design.

pdf:
Questions about generate PDFs
or document context.

ppt:
Questions about generate ppts
or ppt context.

vision:
  Generate image,
  create image

Return ONLY one word:

chat
search
coding
pdf
ppt
vision

User Query:
 ${state.prompt}
`

  const response = await llm.invoke(prompt)
  const selectedAgent = response.content.trim().toLowerCase()

  const traceEntry = {
    timestamp: new Date().toISOString(),
    agentName: "router",
    agent: "router",
    action: `Classified user query -> Routed to '${selectedAgent}' agent`,
    reasoning: `Analyzed prompt intent. Query pattern matched capabilities of '${selectedAgent}' agent.`,
    model: "gemini-2.5-flash"
  }

  return {
    ...state,
    agent: selectedAgent,
    agentTrace: [traceEntry]
  }
}
import fs from "fs"
import { createRequire } from "module"
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters"
import { vectorStore } from "../config/vectorDb.js"
import { getModel } from "../config/llmModels.js"
import { HumanMessage, SystemMessage } from "@langchain/core/messages"
import { deductCredits } from "../utils/deductCredits.js"
import { checkAgentLimit } from "../config/agentLimit.js"

const require = createRequire(import.meta.url)
const pdfParse = require("pdf-parse")

const extractPdfText = async (buffer) => {
  try {
    if (typeof pdfParse === "function") {
      const data = await pdfParse(buffer)
      return data.text
    }
    if (pdfParse?.default && typeof pdfParse.default === "function") {
      const data = await pdfParse.default(buffer)
      return data.text
    }
    if (typeof pdfParse === "object") {
      if (typeof pdfParse.PDFParse === "function") {
        const instance = new pdfParse.PDFParse({ data: buffer })
        const res = await instance.getText()
        return res.text
      }
    }
    const data = await pdfParse(buffer)
    return data.text
  } catch (err) {
    console.error("extractPdfText Error:", err)
    throw new Error("Failed to parse PDF text content: " + err.message)
  }
}

export const pdfRag = async (state) => {
  try {
    if (!state.file || !state.file.path) {
      throw new Error("No PDF file provided in state")
    }

    await checkAgentLimit(state.userId, "pdf")
    const buffer = fs.readFileSync(state.file.path)
    const text = await extractPdfText(buffer)

    if (!text || !text.trim()) {
      return {
        ...state,
        aiResponse: "I couldn't extract any readable text from the uploaded PDF. The file may be image-only, scanned, or empty.",
        agentTrace: []
      }
    }

    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000,
      chunkOverlap: 200
    })

    const docs = await splitter.createDocuments([text])
    const collectionName = `pdf-${Date.now()}`;
    const store = await vectorStore(docs, collectionName)

    const searchResults = await store.similaritySearchWithScore(state.prompt, 5)
    
    const relevantDocs = searchResults.map(([doc]) => doc)
    const context = relevantDocs.map(d => d.pageContent).join("\n\n")

    const ragSources = searchResults.map(([doc, score]) => {
      const rawScore = typeof score === 'number' ? score : 0;
      const normalizedScore = rawScore > 1 ? (1 / (1 + rawScore)) : rawScore;
      const percentage = Math.min(100, Math.max(0, Math.round(normalizedScore * 100)));
      
      return {
        documentName: state.file?.originalname || doc.metadata?.source || "Uploaded Document.pdf",
        page: doc.metadata?.loc?.pageNumber || doc.metadata?.page || 1,
        content: doc.pageContent,
        score: rawScore,
        matchPercentage: `${percentage}%`
      }
    })
    
    const llm = await getModel("pdf-rag")

    const messages = [
      new SystemMessage(`You are CortexAI PDF Assistant.

Rules:

- Answer ONLY from the uploaded PDF context provided.

- Never make up information.

- If the answer is not present in the PDF, reply:

"I couldn't find this information in the uploaded PDF."

- Use Markdown formatting.
`),

      new HumanMessage(`
Context:
${context}

Question:
${state.prompt}
`)
    ]

    const response = await llm.invoke(messages)
    await deductCredits(state.userId, "pdf")

    const traceEntry = {
      timestamp: new Date().toISOString(),
      agentName: "pdfRag",
      agent: "pdfRag",
      action: `Extracted PDF text, generated ${docs.length} chunks, stored in Qdrant, and retrieved top ${searchResults.length} matches`,
      reasoning: `Extracted ${text.length} characters from '${state.file.originalname || "document.pdf"}'. Performed vector search on Qdrant HNSW collection (Top Match: ${ragSources[0]?.matchPercentage || "N/A"}). Formulated ground-truth response based strictly on document context.`,
      model: "gemini-2.5-flash"
    }

    return {
      ...state,
      aiResponse: response.content,
      ragSources,
      agentTrace: [traceEntry]
    }

  } catch (error) {
    console.error("pdfRag Error:", error)
    return {
      ...state,
      aiResponse: error?.message || error?.data?.message || "Failed to analyze PDF document.",
      agentTrace: []
    }
  } finally {
    if (state.file?.path && fs.existsSync(state.file.path)) {
      try {
        fs.unlinkSync(state.file.path)
      } catch (err) {
        console.warn("Could not delete temp file:", err)
      }
    }
  }
}
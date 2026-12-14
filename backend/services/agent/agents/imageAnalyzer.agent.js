
import { HumanMessage, SystemMessage } from "@langchain/core/messages"
import { getModel } from "../config/llmModels.js"
import fs from "fs/promises"
import { deductCredits } from "../utils/deductCredits.js"
import { checkAgentLimit } from "../config/agentLimit.js"
export const imageAnalyzer =async (state) => {
     await checkAgentLimit(state.userId,"image")
    try {
        const llm = await getModel("imageAnalyzer")

        const imageBuffer = await fs.readFile(state.file.path)
        const base64Image = imageBuffer.toString("base64")

        const messages = [
            new SystemMessage(
                `You are CortexAI image analyzer Agent.

Rules:

- Analyze only the uploaded image.
- Answer the user's question accurately.
- If text exists in the image, extract it.
- If charts or tables exist, explain them.
- If something is unclear, say so.
- Use Markdown when helpful.
- Do not hallucinate.
`
            ),
            new HumanMessage(
                {
                    content: [
                        {
                            type: "text",
                            text: state.prompt || "analyze the image"
                        },
                        {
                            type:"image_url",
                            "image_url":{
                                url:`data:${state.file.mimetype};base64,${base64Image}`
                            }
                        }
                    ]
                }

            )
        ]

const response=await llm.invoke(messages)
 await deductCredits(state.userId,"vision")

const traceEntry={
    timestamp:new Date().toISOString(),
    agentName:"imageAnalyzer",
    agent:"imageAnalyzer",
    action:`Analyzed uploaded image '${state.file?.originalname || "image"}'`,
    reasoning:`Processed multimodal image input (${state.file?.mimetype || "image"}) against user query using vision-capable model.`,
    model:"gemini-2.5-flash"
}

return {
    ...state,
    aiResponse:response.content,
    agentTrace:[traceEntry]
}

    } catch (error) {
       console.log(error)
         return {
            ...state,
            aiResponse:error?.data?.message || "failed to analyze image",
            agentTrace:[]
        
}
    }
    finally{
      await fs.unlink(state.file.path)
    }
}
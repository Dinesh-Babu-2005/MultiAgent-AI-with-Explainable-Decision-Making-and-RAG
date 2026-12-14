import axios from "axios"
import { graph } from "../graph/graph.js"
import { addMessage } from "../config/memory.js"
//import redis from "../../../shared/redis/redis.js"


export const agent=async (req,res,next) => {
    try {
        const {prompt,conversationId,agent}=req.body
        const file=req.file
        console.log("file",file)
        const userId=req.headers["x-user-id"]
        try {
            await axios.post(`${process.env.CHAT_SERVICE}/save-message`, {
                conversationId, role: "user", content: prompt
            })
        } catch (err) {
            console.warn("Failed to save user message to chat service:", err?.message)
        }

        const result = await graph.invoke({
            prompt, conversationId, agent, userId, file
        })

        await addMessage(conversationId, "user", prompt)
        await addMessage(conversationId, "assistant", result?.aiResponse || "No response generated.")

        const xaiData = {
            prompt,
            workflowTrace: result?.agentTrace || [],
            retrievalAttribution: result?.ragSources || []
        }

        let savedAssistantMessage = null
        try {
            const savedRes = await axios.post(`${process.env.CHAT_SERVICE}/save-message`, {
                conversationId,
                role: "assistant",
                content: result?.aiResponse,
                images: result?.images,
                artifacts: result?.artifacts,
                xaiData
            })
            savedAssistantMessage = savedRes?.data
        } catch (err) {
            console.warn("Failed to save assistant message to chat service:", err?.message)
        }

        return res.status(200).json({
            _id: savedAssistantMessage?._id,
            content: result?.aiResponse,
            answer: result?.aiResponse,
            images: result?.images,
            artifacts: result?.artifacts,
            xaiData
        })
       
    } catch (error) {
       next(error)
    }
}
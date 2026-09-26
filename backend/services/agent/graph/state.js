import { Annotation } from "@langchain/langgraph";


export const agentState=Annotation.Root({
    prompt:Annotation(),
    aiResponse:Annotation(),
    agent:Annotation(),
    conversationId:Annotation(),
    searchResults:Annotation(),
    images:Annotation(),
    artifacts:Annotation(),
    userId:Annotation(),
    file:Annotation(),
    agentTrace: Annotation({
        reducer: (x, y) => x.concat(y),
        default: () => [],
    }),
    ragSources: Annotation({
        reducer: (x, y) => x.concat(y),
        default: () => [],
    })
})  
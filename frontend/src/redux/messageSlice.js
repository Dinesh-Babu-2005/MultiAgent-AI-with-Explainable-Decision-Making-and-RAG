import { createSlice } from "@reduxjs/toolkit";

const messageSlice=createSlice({
    name:"message",
    initialState:{
      messages:[],
      artifacts:[],
      activeXaiData: null,
      xaiOpenTick: 0,
      isLoading:false
    },
    reducers:{
       setMessages:(state,action)=>{
        state.messages=action.payload
       },
       addMessage:(state,action)=>{
        state.messages.push(action.payload)
       },
       setArtifacts:(state,action)=>{
        state.artifacts=action.payload
       },
       setActiveXaiData:(state,action)=>{
        state.activeXaiData=action.payload
        if(action.payload){
          state.xaiOpenTick+=1
        }
       },
       setIsLoading:(state,action)=>{
        state.isLoading=action.payload
       }
    }
})

export const {setMessages,addMessage,setArtifacts,setActiveXaiData,setIsLoading}=messageSlice.actions 
export default messageSlice.reducer


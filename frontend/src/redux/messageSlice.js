import { createSlice } from "@reduxjs/toolkit";

const messageSlice=createSlice({
    name:"message",
    initialState:{
      messages:[],
      artifacts:[],
      activeXaiData: null,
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
       },
       setIsLoading:(state,action)=>{
        state.isLoading=action.payload
       }
    }
})

export const {setMessages,addMessage,setArtifacts,setActiveXaiData,setIsLoading}=messageSlice.actions 
export default messageSlice.reducer


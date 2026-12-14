import mongoose from "mongoose";

const fileSchema=new mongoose.Schema({
    name:String,
    content:String
},{
    _id:false
})

const artifactSchema=new mongoose.Schema({
    id:Number,
    type:String,
    title:String,
    files:[fileSchema],

},{
    _id:false
})

const workflowTraceSchema=new mongoose.Schema({
    timestamp:String,
    agentName:String,
    agent:String,
    action:String,
    reasoning:String,
    model:String
},{
    _id:false,
    strict:false
})

const retrievalAttributionSchema=new mongoose.Schema({
    documentName:String,
    page:Number,
    content:String,
    score:Number,
    matchPercentage:String
},{
    _id:false,
    strict:false
})

const xaiDataSchema=new mongoose.Schema({
    prompt:String,
    workflowTrace:[workflowTraceSchema],
    retrievalAttribution:[retrievalAttributionSchema]
},{
    _id:false,
    strict:false
})


const messageSchema=new mongoose.Schema({
    conversationId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Conversation"
    },
    role:{
        type:String,
        enum:["user","assistant"]
    },
    content:String,
    images:[String],
    artifacts:[artifactSchema],
    xaiData:{
        type:xaiDataSchema,
        default:undefined
    }

},{
    timestamps:true
})

const Message=mongoose.model("Message",messageSchema)
export default Message
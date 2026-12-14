import { Activity, BookOpen, Check, ChevronDown, ChevronRight, Clock, Code2, Copy, Cpu, Database, Eye, FileText, GitCommit, Lightbulb, PanelRightClose, PanelRightOpen, ShieldCheck, X } from 'lucide-react'
import React, { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { AnimatePresence, easeInOut, motion } from "motion/react"
import Editor from '@monaco-editor/react';
import { setActiveXaiData } from '../redux/messageSlice'

function Artifact() {
  const [collapsed, setCollapsed] = useState(false)
  const dispatch = useDispatch()
  const { artifacts, activeXaiData, xaiOpenTick } = useSelector(state => state.message)
  const [panelMode, setPanelMode] = useState("xai")
  const [tab, setTab] = useState("code")
  const [activeFile, setActiveFile] = useState(0)
  const [copied, setCopied] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [expandedReasoning, setExpandedReasoning] = useState({})

  useEffect(() => {
    if (activeXaiData) {
      setCollapsed(false)
      setPanelMode("xai")
      setMobileOpen(true)
    }
  }, [activeXaiData, xaiOpenTick])

  if ((!artifacts || artifacts.length === 0) && !activeXaiData) return null;

  const hasArtifacts = artifacts && artifacts.length > 0
  const hasXai = Boolean(activeXaiData)
  const currentMode = (panelMode === "xai" && hasXai) || !hasArtifacts ? "xai" : "code"

  const toggleReasoning = (idx) => {
    setExpandedReasoning(prev => ({ ...prev, [idx]: prev[idx] === false ? true : false }))
  }

  const file = hasArtifacts ? artifacts[0]?.files[activeFile] : null
  const htmlFile = hasArtifacts ? artifacts[0]?.files?.find(f => f.name === "index.html") : null
  const cssFile = hasArtifacts ? artifacts[0]?.files?.find(f => f.name === "style.css") : null
  const jsFile = hasArtifacts ? artifacts[0]?.files?.find(f => f.name === "script.js") : null

  const canPreview = Boolean(htmlFile)

  const previewDoc = `
  <!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
     ${cssFile?.content || ""}
    </style>
</head>
<body>
 ${htmlFile?.content || ""} 
<script>
    ${jsFile?.content || ""}
</script>    
</body>
</html>`

  const handleCopy = async () => {
    await navigator.clipboard.writeText(file?.content || "")
    setCopied(true)
    setTimeout(() => {
      setCopied(false)
    }, 2000)
  }

  const detectLanguage = (fileName = "") => {
    const name = fileName.toLowerCase()
    if (name.endsWith(".html")) return "html";
    if (name.endsWith(".css")) return "css";
    if (name.endsWith(".js") || name.endsWith(".jsx")) return "javascript";
    if (name.endsWith(".ts") || name.endsWith(".tsx")) return "typescript";
    if (name.endsWith(".json")) return "json";
    if (name.endsWith(".py")) return "python";
    if (name.endsWith(".java")) return "java";
    if (name.endsWith(".cpp") || name.endsWith(".c")) return "cpp";
    return "plaintext";
  }

  const XaiDashboard = () => {
    const trace = activeXaiData?.workflowTrace || []
    const attribution = activeXaiData?.retrievalAttribution || []

    return (
      <div className="flex-1 overflow-y-auto p-4 space-y-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden bg-[#090b0f]">
        {activeXaiData?.prompt && (
          <div className="bg-white/[0.03] border border-indigo-500/20 rounded-xl p-3 space-y-1">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-indigo-300">
              Evaluated Prompt
            </div>
            <p className="text-xs text-slate-200 leading-relaxed line-clamp-3">
              {activeXaiData.prompt}
            </p>
          </div>
        )}
        
        {/* Metric Summary Cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/[0.03] border border-white/[0.08] p-3 rounded-xl flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <Cpu size={18} />
            </div>
            <div>
              <div className="text-[11px] font-medium text-slate-400">Agent Workflow</div>
              <div className="text-sm font-semibold text-slate-100">{trace.length} Executions</div>
            </div>
          </div>

          <div className="bg-white/[0.03] border border-white/[0.08] p-3 rounded-xl flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <Database size={18} />
            </div>
            <div>
              <div className="text-[11px] font-medium text-slate-400">Attribution</div>
              <div className="text-sm font-semibold text-slate-100">{attribution.length} Vector Sources</div>
            </div>
          </div>
        </div>

        {/* Workflow Trace Timeline */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-300 border-b border-white/[0.06] pb-2">
            <GitCommit size={14} className="text-indigo-400" />
            <span>Workflow Trace Timeline (LangGraph Deltas)</span>
          </div>

          {trace.length === 0 ? (
            <div className="text-xs text-slate-500 italic p-4 text-center border border-dashed border-white/10 rounded-xl">
              No workflow trace logs recorded.
            </div>
          ) : (
            <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-[2px] before:bg-gradient-to-b before:from-indigo-500 before:via-purple-500 before:to-slate-700">
              {trace.map((step, idx) => {
                const isExpanded = expandedReasoning[idx] !== false
                return (
                  <div key={idx} className="relative group">
                    <div className="absolute -left-[23px] top-1.5 w-3.5 h-3.5 rounded-full bg-[#090b0f] border-2 border-indigo-400 flex items-center justify-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                    </div>

                    <div className="bg-white/[0.03] hover:bg-white/[0.05] border border-white/[0.08] rounded-xl p-3.5 transition-all">
                      <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                            {step.agentName || step.agent || "AGENT"}
                          </span>
                          <span className="text-xs font-medium text-slate-200">
                            {step.action || "Executing node"}
                          </span>
                        </div>
                        {step.model && (
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.05] text-slate-400">
                            {step.model}
                          </span>
                        )}
                      </div>

                      {step.timestamp && (
                        <div className="flex items-center gap-1 text-[10px] text-slate-500 mb-3">
                          <Clock size={11} />
                          <span>{new Date(step.timestamp).toLocaleTimeString()}</span>
                        </div>
                      )}

                      {/* Reasoning ("Why") Box */}
                      {step.reasoning && (
                        <div className="mt-2 rounded-lg border border-amber-500/20 bg-amber-500/[0.04] overflow-hidden">
                          <button
                            onClick={() => toggleReasoning(idx)}
                            className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium text-amber-300 hover:bg-amber-500/[0.08] transition-colors cursor-pointer"
                          >
                            <div className="flex items-center gap-1.5">
                              <Lightbulb size={14} className="text-amber-400 shrink-0" />
                              <span>Internal Reasoning ("Why")</span>
                            </div>
                            {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                          </button>

                          {isExpanded && (
                            <div className="px-3 pb-3 pt-1 text-xs text-amber-100/90 leading-relaxed font-sans whitespace-pre-wrap border-t border-amber-500/10">
                              {step.reasoning}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Retrieval Attribution Evidence Cards */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300 border-b border-white/[0.06] pb-2">
            <BookOpen size={14} className="text-emerald-400" />
            <span>Retrieval Attribution Cards (Qdrant HNSW Metrics)</span>
          </div>

          {attribution.length === 0 ? (
            <div className="text-xs text-slate-500 italic p-4 text-center border border-dashed border-white/10 rounded-xl">
              No vector retrieval sources associated with this answer.
            </div>
          ) : (
            <div className="space-y-3">
              {attribution.map((source, idx) => (
                <div key={idx} className="bg-white/[0.03] border border-white/[0.08] hover:border-emerald-500/30 rounded-xl p-3.5 space-y-2.5 transition-all">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <FileText size={15} className="text-emerald-400 shrink-0" />
                      <span className="text-xs font-semibold text-slate-200 truncate max-w-[180px]">
                        {source.documentName || "Uploaded PDF"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.05] text-slate-400">
                        Page {source.page || 1}
                      </span>
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        {source.matchPercentage || "94% Match"}
                      </span>
                    </div>
                  </div>

                  <div className="w-full bg-white/[0.06] h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-500"
                      style={{ width: source.matchPercentage || "90%" }}
                    />
                  </div>

                  <div className="text-xs text-slate-300/90 bg-[#11141c] p-2.5 rounded-lg border border-white/[0.04] font-mono text-[11px] leading-relaxed max-h-32 overflow-y-auto">
                    "{source.content}"
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }

  const PanelContent = ({ onClose }) => {
    return (
      <>
        {!collapsed ? (
          <div className='flex flex-col h-full bg-[#0d0f14]'>
            {/* Header Toolbar */}
            <div className='h-14 px-4 border-b border-white/[0.06] flex items-center gap-3 shrink-0 justify-between'>
              <div className="flex items-center gap-2 min-w-0">
                <button
                  className='flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] transition-colors duration-150 bg-transparent border-none cursor-pointer shrink-0'
                  onClick={onClose ?? (() => setCollapsed(true))}
                >
                  {onClose ? <X size={15} /> : <PanelRightClose size={16} />}
                </button>

                {/* Mode Switcher Tabs */}
                <div className="flex items-center bg-white/[0.04] border border-white/[0.06] p-1 rounded-lg">
                  {hasXai && (
                    <button
                      onClick={() => setPanelMode("xai")}
                      className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md transition-all cursor-pointer ${
                        currentMode === "xai"
                          ? "bg-indigo-600 text-white shadow-sm"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      <ShieldCheck size={12} /> XAI Dashboard
                    </button>
                  )}
                  {hasArtifacts && (
                    <button
                      onClick={() => setPanelMode("code")}
                      className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md transition-all cursor-pointer ${
                        currentMode === "code"
                          ? "bg-indigo-600 text-white shadow-sm"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      <Code2 size={12} /> Code Artifact
                    </button>
                  )}
                </div>
              </div>

              {currentMode === "code" && (
                <div className='flex items-center gap-1 shrink-0'>
                  <button
                    onClick={handleCopy}
                    className='flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium text-slate-400 hover:text-slate-200 hover:bg-white/[0.05] rounded-lg transition-colors duration-150 bg-transparent border-none cursor-pointer'
                  >
                    {copied ? <Check size={15} /> : <Copy size={15} />}
                  </button>
                  {canPreview && (
                    <div className='flex items-center gap-1 bg-white/[0.04] border border-white/[0.06] p-1 rounded-lg'>
                      <button
                        onClick={() => setTab("code")}
                        className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors ${
                          tab === "code" ? "bg-indigo-500 text-white" : "text-slate-500 hover:text-slate-200"
                        }`}
                      >
                        <Code2 size={11} /> Code
                      </button>
                      <button
                        onClick={() => setTab("preview")}
                        className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors ${
                          tab === "preview" ? "bg-indigo-500 text-white" : "text-slate-500 hover:text-slate-200"
                        }`}
                      >
                        <Eye size={11} /> Preview
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Mode Content */}
            {currentMode === "xai" ? (
              <XaiDashboard />
            ) : (
              <>
                <div className='flex h-auto border-b border-white/[0.06] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden shrink-0'>
                  {artifacts[0]?.files?.map((f, index) => (
                    <button
                      key={index}
                      onClick={() => setActiveFile(index)}
                      className={`px-4 py-2.5 text-[11px] font-medium whitespace-nowrap transition-colors duration-150 border-r border-white/[0.05] relative cursor-pointer bg-transparent ${
                        activeFile === index ? "text-indigo-400" : "text-slate-500 hover:text-slate-300"
                      }`}
                    >
                      {f?.name}
                      {activeFile === index && (
                        <div className='absolute bottom-0 left-0 right-0 h-[2px] bg-indigo-500 rounded-t-full' />
                      )}
                    </button>
                  ))}
                </div>

                <div className='flex-1 overflow-hidden'>
                  {tab === "preview" && canPreview ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.3 }}
                      className='w-full h-full'
                    >
                      <iframe title='preview' srcDoc={previewDoc} sandbox='allow-scripts' className='w-full h-full bg-white' />
                    </motion.div>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.3 }}
                      className='w-full h-full'
                    >
                      <Editor
                        theme='vs-dark'
                        language={detectLanguage(file?.name)}
                        value={file?.content}
                        options={{
                          readOnly: true,
                          minimap: { enabled: false },
                          fontSize: 13,
                          wordWrap: "on",
                          automaticLayout: true,
                          scrollBeyondLastLine: false,
                          padding: { top: 16 },
                          lineNumbers: "on",
                          renderLineHighlight: "none"
                        }}
                      />
                    </motion.div>
                  )}
                </div>
              </>
            )}
          </div>
        ) : (
          <div className='hidden lg:flex h-full border-l border-white/[0.06] bg-[#0d0f14] flex-col items-center py-4 gap-3 shrink-0'>
            <button
              className='flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] transition-colors duration-150 bg-transparent border-none cursor-pointer shrink-0'
              onClick={() => setCollapsed(false)}
            >
              <PanelRightOpen size={16} />
            </button>
            <div className='flex items-center gap-2 flex-1 min-w-0'>
              <div
                className='text-[10px] font-medium text-indigo-400 tracking-widest uppercase whitespace-nowrap'
                style={{
                  writingMode: "vertical-lr",
                  transform: "rotate(180deg)"
                }}
              >
                {currentMode === "xai" ? "Dual-Trace XAI Dashboard" : artifacts[0]?.title}
              </div>
            </div>
          </div>
        )}
      </>
    )
  }

  return (
    <>
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed bottom-24 right-4 z-40 flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-[12px] font-medium shadow-lg shadow-indigo-500/20 border-none cursor-pointer transition-colors duration-150"
      >
        {currentMode === "xai" ? <ShieldCheck size={13} /> : <Code2 size={13} />}
        <span>{currentMode === "xai" ? "View XAI Trace" : "View Code"}</span>
      </button>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="lg:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.25, ease: easeInOut }}
              className="lg:hidden fixed inset-y-0 right-0 z-50 w-[88vw] max-w-[420px] border-l border-white/[0.06] overflow-hidden"
            >
              <PanelContent onClose={() => setMobileOpen(false)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ width: 420 }}
        animate={{ width: collapsed ? 48 : 420 }}
        transition={{ duration: 0.25, ease: easeInOut }}
        className='hidden lg:flex h-full border-l border-white/[0.06] flex-col overflow-hidden shrink-0'
      >
        <PanelContent />
      </motion.div>
    </>
  )
}

export default Artifact

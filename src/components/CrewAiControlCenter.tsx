'use client';

import React, { useState } from 'react';
import { BIDSENSE_MANAGED_AGENTS } from '@/lib/crewai/agents';
import { PRESET_CREWS } from '@/lib/crewai/preset-crews';
import { CrewResult, ThoughtStep, ProcessMode } from '@/lib/crewai/types';
import { useAppState } from './AppState';
import {
  Users,
  Play,
  Bot,
  Terminal,
  ShieldAlert,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Cpu,
  Layers,
  ArrowRight,
  RefreshCw,
  Send,
  X,
  FileText,
  Download,
  Info,
  Zap,
} from 'lucide-react';

export function CrewAiControlCenter() {
  const { selectedServices, simulatorInputs } = useAppState();

  const [activePreset, setActivePreset] = useState<string>('full_audit');
  const [processMode, setProcessMode] = useState<ProcessMode>('hierarchical');
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [useCustomPrompt, setUseCustomPrompt] = useState<boolean>(false);

  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [executionResult, setExecutionResult] = useState<CrewResult | null>(null);

  // Chat with single agent state
  const [selectedAgentForChat, setSelectedAgentForChat] = useState<string | null>(null);
  const [chatMessage, setChatMessage] = useState<string>('');
  const [chatHistory, setChatHistory] = useState<Array<{ sender: 'user' | 'agent'; text: string; time: string }>>([]);
  const [isChatSending, setIsChatSending] = useState<boolean>(false);

  const handleKickoffCrew = async () => {
    setIsRunning(true);
    setExecutionResult(null);

    const contextData = {
      selectedServiceIds: Array.from(selectedServices),
      payingSMEs: simulatorInputs.payingSMEs,
      activeC2Partners: simulatorInputs.activeC2Partners,
      isAnnual: false,
      timestamp: new Date().toISOString(),
    };

    try {
      const res = await fetch('/api/crew/kickoff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          presetKey: useCustomPrompt ? undefined : activePreset,
          process: processMode,
          contextData,
          customPrompt: useCustomPrompt ? customPrompt : undefined,
        }),
      });

      const data = await res.json();
      if (data.success && data.result) {
        setExecutionResult(data.result);
      }
    } catch (err) {
      console.error('Failed to run crew:', err);
    } finally {
      setIsRunning(false);
    }
  };

  const handleAgentChatSend = async () => {
    if (!chatMessage.trim() || !selectedAgentForChat) return;

    const userText = chatMessage.trim();
    const now = new Date().toLocaleTimeString('en-GB', { hour12: false });
    
    setChatHistory(prev => [...prev, { sender: 'user', text: userText, time: now }]);
    setChatMessage('');
    setIsChatSending(true);

    try {
      const res = await fetch('/api/crew/agent-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agentId: selectedAgentForChat,
          message: userText,
          contextData: {
            selectedServiceIds: Array.from(selectedServices),
            payingSMEs: simulatorInputs.payingSMEs,
          },
        }),
      });

      const data = await res.json();
      if (data.success) {
        setChatHistory(prev => [
          ...prev,
          { sender: 'agent', text: data.reply, time: new Date().toLocaleTimeString('en-GB', { hour12: false }) },
        ]);
      }
    } catch (e) {
      console.error('Chat error:', e);
    } finally {
      setIsChatSending(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
              <Cpu className="w-3.5 h-3.5" /> CrewAI Multi-Agent Framework
            </span>
            <span className="text-xs text-slate-500">v2.4 Autonomous Crew Orchestrator</span>
          </div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            Managed Agent Crew Control Center
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Role-based autonomous agents collaborating via sequential & hierarchical workflows to analyze tenders, audit pricing floors, and enforce PA23 compliance.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleKickoffCrew}
            disabled={isRunning}
            className="btn-primary flex items-center gap-2 text-sm px-5 py-2.5 shadow-lg shadow-amber-600/20 hover:shadow-amber-600/40"
          >
            {isRunning ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                <span>Running Crew AI...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-slate-950 text-slate-950" />
                <span>Kickoff Crew Execution</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Roster of 6 Managed Agents */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Users className="w-4 h-4 text-amber-400" /> Active Managed Agent Roster (6 Autonomous Agents)
          </h3>
          <span className="text-xs text-slate-500">Powered by Gemini 3.6 Flash & CrewAI Engine</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {BIDSENSE_MANAGED_AGENTS.map(agent => (
            <div
              key={agent.id}
              className="bg-slate-800/60 border border-slate-700/80 rounded-lg p-3.5 hover:border-slate-600 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xl">{agent.avatar}</span>
                  <span className={`px-2 py-0.5 text-[10px] font-semibold rounded-full border ${agent.badgeColor}`}>
                    ACTIVE
                  </span>
                </div>
                <h4 className="font-semibold text-slate-100 text-sm">{agent.name}</h4>
                <p className="text-xs text-amber-400 font-medium mt-0.5 line-clamp-1">{agent.role}</p>
                <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">{agent.goal}</p>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-700/50 flex items-center justify-between">
                <div className="flex flex-wrap gap-1">
                  {agent.tools.map(t => (
                    <span key={t} className="px-1.5 py-0.5 bg-slate-900/80 border border-slate-700 text-[10px] text-slate-400 rounded">
                      {t}
                    </span>
                  ))}
                </div>
                <button
                  onClick={() => {
                    setSelectedAgentForChat(agent.id);
                    setChatHistory([
                      {
                        sender: 'agent',
                        text: `Hello! I am ${agent.name}. How can I assist you with ${agent.role}?`,
                        time: new Date().toLocaleTimeString('en-GB', { hour12: false }),
                      },
                    ]);
                  }}
                  className="text-xs font-medium text-amber-400 hover:text-amber-300 flex items-center gap-1 ml-2"
                >
                  <Bot className="w-3.5 h-3.5" /> Direct Chat
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Crew Execution Configuration */}
      <div className="bg-slate-800/40 border border-slate-700/70 rounded-lg p-4 space-y-4">
        <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
          <Layers className="w-4 h-4 text-blue-400" /> Crew Execution Settings & Preset Pipelines
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Preset Selector */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Select Preset Crew Pipeline
            </label>
            <div className="space-y-2">
              {Object.entries(PRESET_CREWS).map(([key, crew]) => (
                <div
                  key={key}
                  onClick={() => {
                    setActivePreset(key);
                    setUseCustomPrompt(false);
                    setProcessMode(crew.process);
                  }}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    !useCustomPrompt && activePreset === key
                      ? 'bg-amber-950/30 border-amber-500/80 ring-1 ring-amber-500/50'
                      : 'bg-slate-800/50 border-slate-700/80 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-xs text-slate-200">{crew.name}</span>
                    <span className="px-2 py-0.5 text-[10px] font-semibold bg-slate-700 text-slate-300 rounded uppercase">
                      {crew.process}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 leading-snug">{crew.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Execution Mode & Custom Prompt */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Crew Orchestration Process Mode
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setProcessMode('hierarchical')}
                  className={`p-2.5 rounded-lg border text-xs font-medium text-left transition-all ${
                    processMode === 'hierarchical'
                      ? 'bg-amber-600/20 border-amber-500 text-amber-300'
                      : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="font-semibold text-slate-200">Hierarchical Process</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Crew Manager delegates tasks and synthesizes results</div>
                </button>

                <button
                  type="button"
                  onClick={() => setProcessMode('sequential')}
                  className={`p-2.5 rounded-lg border text-xs font-medium text-left transition-all ${
                    processMode === 'sequential'
                      ? 'bg-amber-600/20 border-amber-500 text-amber-300'
                      : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="font-semibold text-slate-200">Sequential Process</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Linear task pipeline passing observations down</div>
                </button>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-slate-400">
                  Custom Tender Intelligence Directive (Optional)
                </label>
                <button
                  type="button"
                  onClick={() => setUseCustomPrompt(!useCustomPrompt)}
                  className="text-xs text-amber-400 hover:underline"
                >
                  {useCustomPrompt ? 'Use Preset Pipelines' : 'Enable Custom Prompt'}
                </button>
              </div>

              {useCustomPrompt ? (
                <textarea
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  placeholder="e.g. Audit NHS Digital Outcome bid requirements, check PA23 standstill risk, and optimize bundle for PSL Tier B..."
                  rows={3}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 placeholder-slate-500 focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                />
              ) : (
                <p className="text-xs text-slate-500 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
                  Currently configured to run preset: <strong className="text-slate-300">{PRESET_CREWS[activePreset]?.name}</strong>.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Crew Execution Results & Live Thought Stream */}
      {executionResult && (
        <div className="space-y-4 animate-fade-in">
          {/* Executive Summary Card */}
          <div className="bg-slate-800/90 border border-amber-500/40 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-slate-100 text-base">{executionResult.crewName} Deliverable</h3>
              </div>
              <span className="px-2.5 py-0.5 text-xs font-semibold rounded bg-emerald-900/40 text-emerald-300 border border-emerald-700/50">
                STATUS: {executionResult.status.toUpperCase()} ({executionResult.durationMs}ms)
              </span>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed bg-slate-900/60 p-3 rounded-lg border border-slate-800">
              {executionResult.finalSummary}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 text-center">
              <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                <div className="text-xs text-slate-400">Delegation Steps</div>
                <div className="text-lg font-bold text-amber-400">{executionResult.delegationsCount}</div>
              </div>
              <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                <div className="text-xs text-slate-400">Tools Executed</div>
                <div className="text-lg font-bold text-blue-400">{executionResult.toolsExecutedCount}</div>
              </div>
              <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                <div className="text-xs text-slate-400">Tasks Completed</div>
                <div className="text-lg font-bold text-emerald-400">{executionResult.taskOutputs.length}</div>
              </div>
              <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                <div className="text-xs text-slate-400">Process Mode</div>
                <div className="text-lg font-bold text-purple-400">{executionResult.process.toUpperCase()}</div>
              </div>
            </div>
          </div>

          {/* Task Outputs Tabs/Cards */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <FileText className="w-4 h-4 text-amber-400" /> Agent Task Outputs & Deliverables
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {executionResult.taskOutputs.map((taskOut, idx) => (
                <div key={idx} className="bg-slate-800/60 border border-slate-700 rounded-lg p-3.5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-amber-400 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" /> {taskOut.agentName}
                    </span>
                    <span className="text-[10px] text-slate-500">Task #{idx + 1}</span>
                  </div>
                  <p className="text-xs text-slate-400 font-medium mb-2">{taskOut.description}</p>
                  <div className="bg-slate-900/90 border border-slate-800 rounded p-2.5 text-xs text-slate-200 whitespace-pre-wrap font-sans leading-relaxed max-h-48 overflow-y-auto">
                    {taskOut.output}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Live Thought Stream Console */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
            <div className="bg-slate-900/90 px-4 py-2.5 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-400" />
                <span className="font-mono text-xs text-slate-300 font-semibold">
                  CrewAI Agent Reasoning Stream ({executionResult.logs.length} Thought Steps)
                </span>
              </div>
              <span className="text-[11px] text-slate-500 font-mono">Process: {executionResult.process}</span>
            </div>

            <div className="p-4 space-y-2.5 max-h-96 overflow-y-auto font-mono text-xs">
              {executionResult.logs.map((log) => (
                <div
                  key={log.id}
                  className={`p-2.5 rounded border transition-colors ${
                    log.type === 'thought'
                      ? 'bg-slate-900/60 border-slate-800 text-slate-300'
                      : log.type === 'action'
                      ? 'bg-blue-950/30 border-blue-800/50 text-blue-200'
                      : log.type === 'observation'
                      ? 'bg-emerald-950/30 border-emerald-800/50 text-emerald-200'
                      : log.type === 'delegation'
                      ? 'bg-amber-950/30 border-amber-800/50 text-amber-200'
                      : 'bg-purple-950/30 border-purple-800/50 text-purple-200 font-semibold'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1 text-[11px] text-slate-400">
                    <span className="font-bold text-amber-400 flex items-center gap-1">
                      [{log.agentName}] <span className="uppercase text-[9px] px-1 bg-slate-800 text-slate-300 rounded">{log.type}</span>
                    </span>
                    <span className="text-[10px] text-slate-500">{log.timestamp}</span>
                  </div>
                  <p className="whitespace-pre-wrap leading-relaxed text-[11px]">{log.content}</p>

                  {Boolean(log.toolResult) && (
                    <div className="mt-2 bg-slate-900 p-2 rounded border border-slate-800 text-[10px] text-emerald-400 overflow-x-auto">
                      <div className="font-bold text-slate-400 mb-1">Observation Data ({log.toolName}):</div>
                      <pre>{JSON.stringify(log.toolResult, null, 2)}</pre>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Direct Agent Chat Drawer / Modal */}
      {selectedAgentForChat && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col h-[520px]">
            {/* Header */}
            <div className="bg-slate-800 px-4 py-3 border-b border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xl">
                  {BIDSENSE_MANAGED_AGENTS.find(a => a.id === selectedAgentForChat)?.avatar}
                </span>
                <div>
                  <h3 className="font-bold text-slate-100 text-sm">
                    {BIDSENSE_MANAGED_AGENTS.find(a => a.id === selectedAgentForChat)?.name}
                  </h3>
                  <p className="text-xs text-amber-400">
                    {BIDSENSE_MANAGED_AGENTS.find(a => a.id === selectedAgentForChat)?.role}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedAgentForChat(null)}
                className="text-slate-400 hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Chat History Messages */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-950">
              {chatHistory.map((msg, i) => (
                <div
                  key={i}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-lg p-3 text-xs leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-amber-600 text-slate-950 font-medium'
                        : 'bg-slate-800 border border-slate-700 text-slate-100 whitespace-pre-wrap'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-[10px] text-slate-500 mt-1">{msg.time}</span>
                </div>
              ))}
              {isChatSending && (
                <div className="flex items-center gap-2 text-xs text-amber-400">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Agent processing query and executing tools...</span>
                </div>
              )}
            </div>

            {/* Input Bar */}
            <div className="p-3 bg-slate-900 border-t border-slate-800 flex items-center gap-2">
              <input
                type="text"
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAgentChatSend()}
                placeholder="Ask this agent a tender, pricing, or compliance question..."
                className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
              />
              <button
                onClick={handleAgentChatSend}
                disabled={isChatSending}
                className="btn-primary text-xs px-4 py-2 flex items-center gap-1"
              >
                <Send className="w-3.5 h-3.5 text-slate-950" />
                <span>Send</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

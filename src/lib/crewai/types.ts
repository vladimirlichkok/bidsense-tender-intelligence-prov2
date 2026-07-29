export type ProcessMode = 'sequential' | 'hierarchical';

export interface CrewTool {
  name: string;
  description: string;
  parametersSchema?: Record<string, unknown>;
  execute: (args: Record<string, unknown>) => Promise<unknown> | unknown;
}

export interface AgentConfig {
  id: string;
  name: string;
  role: string;
  goal: string;
  backstory: string;
  tools: string[];
  allowDelegation?: boolean;
  verbose?: boolean;
  avatar?: string;
  badgeColor?: string;
}

export interface TaskConfig {
  id: string;
  description: string;
  expectedOutput: string;
  agentId: string;
  asyncExecution?: boolean;
  tools?: string[];
}

export interface ThoughtStep {
  id: string;
  timestamp: string;
  agentId: string;
  agentName: string;
  type: 'thought' | 'action' | 'observation' | 'delegation' | 'final_answer';
  content: string;
  toolName?: string;
  toolArgs?: Record<string, unknown>;
  toolResult?: unknown;
}

export interface CrewExecutionConfig {
  crewId: string;
  name: string;
  description: string;
  process: ProcessMode;
  managerAgentId?: string;
  agents: AgentConfig[];
  tasks: TaskConfig[];
  contextData?: Record<string, unknown>;
}

export interface CrewResult {
  executionId: string;
  crewName: string;
  process: ProcessMode;
  status: 'completed' | 'failed' | 'running';
  startTime: string;
  endTime?: string;
  durationMs?: number;
  logs: ThoughtStep[];
  taskOutputs: Array<{
    taskId: string;
    agentId: string;
    agentName: string;
    description: string;
    output: string;
  }>;
  finalSummary: string;
  delegationsCount: number;
  toolsExecutedCount: number;
}

export interface Task {
  id: number;
  date: string;
  developerName: string;
  team: string;
  taskDescription: string;
  jiraTicket?: string | null;
  useCase: string;
  toolUsed: string;
  estimatedHours: number;
  actualHours: number;
  aiGeneratedCodePct: number;
  developerSatisfaction: number;
  status: string;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PlatformSnapshot {
  id: number;
  weekStarting: string;
  platform: string;
  activeUsers: number;
  totalSuggestions?: number | null;
  acceptedSuggestions?: number | null;
  acceptanceRatePct?: number | null;
  linesOfCodeSuggested?: number | null;
  linesOfCodeAccepted?: number | null;
  prsWithAiAssistance?: number | null;
  totalPrsMerged?: number | null;
  aiAssistedPrPct?: number | null;
  commitsByAi?: number | null;
  agentModeSessions?: number | null;
  totalSessions?: number | null;
  avgTokenCostUsd?: number | null;
  notes?: string | null;
  createdAt: string;
}

export interface BreakdownItem {
  label: string;
  avgProductivityGainPct: number;
  hoursSaved: number;
  taskCount: number;
}

export interface DashboardData {
  totalTasksLogged: number;
  totalTasksCompleted: number;
  totalHoursSaved: number;
  avgProductivityGainPct: number;
  avgAiCodePct: number;
  avgSatisfaction: number;
  deliverySpeedupMultiplier: number;
  totalLocAccepted: number;
  combinedActiveUsers: number;
  latestWeek: string | null;
  latestCopilot: PlatformSnapshot | null;
  latestClaude: PlatformSnapshot | null;
  combinedAiPrPct: number | null;
  agentModeAdoptionPct: number | null;
  hourlyRateGbp: number;
  costSavingsGbp: number;
  claudeTotalCostUsd: number;
  copilotMonthlyCostUsd: number;
  totalToolCostUsd: number;
  roi: number | null;
  byUseCase: BreakdownItem[];
  byTeam: BreakdownItem[];
  byDeveloper: BreakdownItem[];
  byTool: BreakdownItem[];
}

export interface TrendPoint {
  week: string;
  hoursSaved: number;
  avgProductivityGainPct: number | null;
  tasksCompleted: number;
  copilotAcceptanceRate: number | null;
  claudeAcceptanceRate: number | null;
  copilotActiveUsers: number | null;
  claudeActiveUsers: number | null;
  copilotAiPrPct: number | null;
  claudeAiPrPct: number | null;
}

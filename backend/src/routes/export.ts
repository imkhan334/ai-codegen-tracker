import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';

const router = Router();

function escapeCsv(value: unknown): string {
  if (value == null) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function buildCsvRow(values: unknown[]): string {
  return values.map(escapeCsv).join(',');
}

// GET /api/export/csv — all tasks as CSV
router.get('/csv', async (_req: Request, res: Response) => {
  try {
    const tasks = await prisma.task.findMany({ orderBy: { date: 'desc' } });

    const headers = [
      'Date',
      'Developer',
      'Team',
      'Task Description',
      'Jira Ticket',
      'Use Case',
      'Tool',
      'Estimated Hours',
      'Actual Hours',
      'Hours Saved',
      'Productivity %',
      'AI Generated %',
      'Satisfaction (1-5)',
      'Status',
      'Notes',
    ];

    const rows = tasks.map((t) => {
      const hoursSaved = t.estimatedHours - t.actualHours;
      const productivityPct =
        t.estimatedHours > 0
          ? Math.round(((t.estimatedHours - t.actualHours) / t.estimatedHours) * 1000) / 10
          : 0;
      return buildCsvRow([
        t.date,
        t.developerName,
        t.team,
        t.taskDescription,
        t.jiraTicket,
        t.useCase,
        t.toolUsed,
        t.estimatedHours,
        t.actualHours,
        Math.round(hoursSaved * 10) / 10,
        productivityPct,
        t.aiGeneratedCodePct,
        t.developerSatisfaction,
        t.status,
        t.notes,
      ]);
    });

    const csv = [headers.join(','), ...rows].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="ai-tracker-tasks.csv"');
    res.send(csv);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to export tasks CSV' });
  }
});

// GET /api/export/snapshots-csv — all snapshots as CSV
router.get('/snapshots-csv', async (_req: Request, res: Response) => {
  try {
    const snapshots = await prisma.platformSnapshot.findMany({
      orderBy: [{ weekStarting: 'desc' }, { platform: 'asc' }],
    });

    const headers = [
      'Week Starting',
      'Platform',
      'Active Users',
      'Total Suggestions',
      'Accepted Suggestions',
      'Acceptance Rate %',
      'LoC Suggested',
      'LoC Accepted',
      'PRs with AI',
      'Total PRs',
      'AI-Assisted PR %',
      'Commits by AI',
      'Agent Mode Sessions',
      'Total Sessions',
      'Avg Token Cost (USD)',
      'Notes',
    ];

    const rows = snapshots.map((s) =>
      buildCsvRow([
        s.weekStarting,
        s.platform,
        s.activeUsers,
        s.totalSuggestions,
        s.acceptedSuggestions,
        s.acceptanceRatePct,
        s.linesOfCodeSuggested,
        s.linesOfCodeAccepted,
        s.prsWithAiAssistance,
        s.totalPrsMerged,
        s.aiAssistedPrPct,
        s.commitsByAi,
        s.agentModeSessions,
        s.totalSessions,
        s.avgTokenCostUsd,
        s.notes,
      ])
    );

    const csv = [headers.join(','), ...rows].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="ai-tracker-snapshots.csv"'
    );
    res.send(csv);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to export snapshots CSV' });
  }
});

// GET /api/export/vista-report — weekly summary CSV for Vista reporting
router.get('/vista-report', async (_req: Request, res: Response) => {
  try {
    const hourlyRateGbp = parseFloat(process.env.HOURLY_RATE_GBP ?? '50') || 50;

    const [allTasks, allSnapshots] = await Promise.all([
      prisma.task.findMany({ orderBy: { date: 'asc' } }),
      prisma.platformSnapshot.findMany({ orderBy: { weekStarting: 'asc' } }),
    ]);

    function getWeekStart(dateStr: string): string {
      const date = new Date(dateStr);
      const day = date.getDay();
      const diff = day === 0 ? -6 : 1 - day;
      const monday = new Date(date);
      monday.setDate(date.getDate() + diff);
      return monday.toISOString().slice(0, 10);
    }

    // Aggregate tasks by week
    const tasksByWeek: Record<
      string,
      { hoursSaved: number; totalGain: number; completed: number }
    > = {};
    allTasks.forEach((t) => {
      if (t.status !== 'Completed') return;
      const week = getWeekStart(t.date);
      if (!tasksByWeek[week]) tasksByWeek[week] = { hoursSaved: 0, totalGain: 0, completed: 0 };
      tasksByWeek[week].hoursSaved += t.estimatedHours - t.actualHours;
      tasksByWeek[week].totalGain +=
        ((t.estimatedHours - t.actualHours) / t.estimatedHours) * 100;
      tasksByWeek[week].completed += 1;
    });

    // Aggregate snapshots by week
    const snapsByWeek: Record<
      string,
      {
        copilotAcceptance: number | null;
        claudeAcceptance: number | null;
        combActiveUsers: number;
        combAiPrPct: number | null;
        totalPrsAi: number;
        totalPrs: number;
      }
    > = {};
    allSnapshots.forEach((s) => {
      if (!snapsByWeek[s.weekStarting]) {
        snapsByWeek[s.weekStarting] = {
          copilotAcceptance: null,
          claudeAcceptance: null,
          combActiveUsers: 0,
          combAiPrPct: null,
          totalPrsAi: 0,
          totalPrs: 0,
        };
      }
      const e = snapsByWeek[s.weekStarting];
      e.combActiveUsers += s.activeUsers;
      e.totalPrsAi += s.prsWithAiAssistance ?? 0;
      e.totalPrs += s.totalPrsMerged ?? 0;
      if (s.platform === 'GitHub Copilot') e.copilotAcceptance = s.acceptanceRatePct ?? null;
      if (s.platform === 'Claude Code') e.claudeAcceptance = s.acceptanceRatePct ?? null;
    });

    // Compute combined AI PR % per week
    Object.values(snapsByWeek).forEach((e) => {
      if (e.totalPrs > 0) {
        e.combAiPrPct = Math.round((e.totalPrsAi / e.totalPrs) * 1000) / 10;
      }
    });

    const allWeeks = [
      ...new Set([...Object.keys(tasksByWeek), ...Object.keys(snapsByWeek)]),
    ].sort();

    const headers = [
      'Week Starting',
      'Combined Active Users',
      'Copilot Acceptance Rate %',
      'Claude Code Acceptance Rate %',
      'AI-Assisted PR %',
      'Tasks Completed',
      'Hours Saved',
      'Productivity Gain %',
      'Cost Savings (GBP)',
      'Delivery Speedup',
    ];

    const rows = allWeeks.map((week) => {
      const t = tasksByWeek[week];
      const s = snapsByWeek[week];
      const hoursSaved = t?.hoursSaved ?? 0;
      const avgGain =
        t && t.completed > 0
          ? Math.round(t.totalGain / t.completed)
          : null;
      // Crude delivery speedup: if we have avg gain we can derive it
      const speedup = avgGain != null ? Math.round(100 / (100 - avgGain) * 10) / 10 : null;

      return buildCsvRow([
        week,
        s?.combActiveUsers ?? '',
        s?.copilotAcceptance ?? '',
        s?.claudeAcceptance ?? '',
        s?.combAiPrPct ?? '',
        t?.completed ?? 0,
        Math.round(hoursSaved * 10) / 10,
        avgGain ?? '',
        Math.round(hoursSaved * hourlyRateGbp * 100) / 100,
        speedup ?? '',
      ]);
    });

    const csv = [headers.join(','), ...rows].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="ai-tracker-vista-report.csv"'
    );
    res.send(csv);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate Vista report' });
  }
});

export default router;

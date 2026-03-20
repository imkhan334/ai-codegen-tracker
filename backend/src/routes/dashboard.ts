import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';

const router = Router();

function getEnvNum(key: string, defaultVal: number): number {
  const val = parseFloat(process.env[key] ?? '');
  return isNaN(val) ? defaultVal : val;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

// GET /api/dashboard — main aggregated metrics
router.get('/', async (_req: Request, res: Response) => {
  try {
    const hourlyRateGbp = getEnvNum('HOURLY_RATE_GBP', 50);
    const copilotSeatCostUsd = getEnvNum('COPILOT_SEAT_COST_USD', 19);

    const [allTasks, allSnapshots] = await Promise.all([
      prisma.task.findMany({ orderBy: { date: 'asc' } }),
      prisma.platformSnapshot.findMany({ orderBy: [{ weekStarting: 'asc' }, { platform: 'asc' }] }),
    ]);

    const completedTasks = allTasks.filter((t) => t.status === 'Completed');

    // ── Productivity metrics from tasks ──────────────────────────────────────
    const totalHoursSaved = completedTasks.reduce(
      (sum, t) => sum + (t.estimatedHours - t.actualHours),
      0
    );
    const totalEstimated = completedTasks.reduce((sum, t) => sum + t.estimatedHours, 0);
    const totalActual = completedTasks.reduce((sum, t) => sum + t.actualHours, 0);

    const avgProductivityGainPct =
      completedTasks.length > 0
        ? round2(
            completedTasks.reduce(
              (sum, t) =>
                sum + ((t.estimatedHours - t.actualHours) / t.estimatedHours) * 100,
              0
            ) / completedTasks.length
          )
        : 0;

    const avgAiCodePct =
      allTasks.length > 0
        ? round2(allTasks.reduce((sum, t) => sum + t.aiGeneratedCodePct, 0) / allTasks.length)
        : 0;

    const avgSatisfaction =
      allTasks.length > 0
        ? round2(allTasks.reduce((sum, t) => sum + t.developerSatisfaction, 0) / allTasks.length)
        : 0;

    const deliverySpeedupMultiplier =
      totalActual > 0 ? round2(totalEstimated / totalActual) : 0;

    // ── Breakdowns ────────────────────────────────────────────────────────────
    function breakdown(
      tasks: typeof completedTasks,
      keyFn: (t: (typeof completedTasks)[0]) => string
    ) {
      const map: Record<string, { totalGain: number; count: number; hoursSaved: number }> = {};
      tasks.forEach((t) => {
        const key = keyFn(t);
        if (!map[key]) map[key] = { totalGain: 0, count: 0, hoursSaved: 0 };
        map[key].totalGain +=
          ((t.estimatedHours - t.actualHours) / t.estimatedHours) * 100;
        map[key].count += 1;
        map[key].hoursSaved += t.estimatedHours - t.actualHours;
      });
      return Object.entries(map)
        .map(([label, v]) => ({
          label,
          avgProductivityGainPct: round2(v.totalGain / v.count),
          hoursSaved: round2(v.hoursSaved),
          taskCount: v.count,
        }))
        .sort((a, b) => b.avgProductivityGainPct - a.avgProductivityGainPct);
    }

    const byUseCase = breakdown(completedTasks, (t) => t.useCase);
    const byTeam = breakdown(completedTasks, (t) => t.team);
    const byDeveloper = breakdown(completedTasks, (t) => t.developerName);
    const byTool = breakdown(completedTasks, (t) => t.toolUsed);

    // All tasks breakdown for tool (include in-progress too)
    const byToolAll: Record<string, number> = {};
    allTasks.forEach((t) => {
      byToolAll[t.toolUsed] = (byToolAll[t.toolUsed] ?? 0) + 1;
    });

    // ── Platform snapshot metrics ─────────────────────────────────────────────
    const copilotSnapshots = allSnapshots.filter((s) => s.platform === 'GitHub Copilot');
    const claudeSnapshots = allSnapshots.filter((s) => s.platform === 'Claude Code');

    const latestCopilot =
      copilotSnapshots.length > 0
        ? copilotSnapshots[copilotSnapshots.length - 1]
        : null;
    const latestClaude =
      claudeSnapshots.length > 0
        ? claudeSnapshots[claudeSnapshots.length - 1]
        : null;

    // Combined active users (latest week for both)
    const latestWeek =
      allSnapshots.length > 0
        ? allSnapshots[allSnapshots.length - 1].weekStarting
        : null;

    const latestWeekSnapshots = latestWeek
      ? allSnapshots.filter((s) => s.weekStarting === latestWeek)
      : [];

    const combinedActiveUsers = [...new Set(latestWeekSnapshots.flatMap((s) => s.activeUsers))].reduce(
      (max, v) => Math.max(max, v),
      0
    );
    // Actually sum unique users per platform in latest week
    const combinedActiveUsersActual = latestWeekSnapshots.reduce((sum, s) => sum + s.activeUsers, 0);

    // Combined LoC accepted (all time)
    const totalLocAccepted = allSnapshots.reduce(
      (sum, s) => sum + (s.linesOfCodeAccepted ?? 0),
      0
    );

    // AI-assisted PR pct (latest week combined)
    const latestTotalPrsAi = latestWeekSnapshots.reduce(
      (sum, s) => sum + (s.prsWithAiAssistance ?? 0),
      0
    );
    const latestTotalPrs = latestWeekSnapshots.reduce(
      (sum, s) => sum + (s.totalPrsMerged ?? 0),
      0
    );
    const combinedAiPrPct =
      latestTotalPrs > 0
        ? round2((latestTotalPrsAi / latestTotalPrs) * 100)
        : null;

    // Agent mode adoption (latest week combined)
    const latestAgentSessions = latestWeekSnapshots.reduce(
      (sum, s) => sum + (s.agentModeSessions ?? 0),
      0
    );
    const latestTotalSessions = latestWeekSnapshots.reduce(
      (sum, s) => sum + (s.totalSessions ?? 0),
      0
    );
    const agentModeAdoptionPct =
      latestTotalSessions > 0
        ? round2((latestAgentSessions / latestTotalSessions) * 100)
        : null;

    // ── Business impact ───────────────────────────────────────────────────────
    const costSavingsGbp = round2(totalHoursSaved * hourlyRateGbp);

    // Claude Code cost: sum of (avgTokenCostUsd × totalSessions) per snapshot
    const claudeTotalCostUsd = claudeSnapshots.reduce(
      (sum, s) =>
        sum +
        (s.avgTokenCostUsd != null && s.totalSessions != null
          ? s.avgTokenCostUsd * s.totalSessions
          : 0),
      0
    );

    // Copilot cost: seat cost × max active users in any week
    const maxCopilotUsers = copilotSnapshots.reduce(
      (max, s) => Math.max(max, s.activeUsers),
      0
    );
    const copilotMonthlyCostUsd = maxCopilotUsers * copilotSeatCostUsd;

    const totalToolCostUsd = round2(claudeTotalCostUsd + copilotMonthlyCostUsd);

    // ROI: cost savings converted to USD (approx 1.25) / tool cost
    const roi =
      totalToolCostUsd > 0
        ? round2((costSavingsGbp * 1.25) / totalToolCostUsd)
        : null;

    res.json({
      // Summary counts
      totalTasksLogged: allTasks.length,
      totalTasksCompleted: completedTasks.length,

      // Productivity (from tasks)
      totalHoursSaved: round2(totalHoursSaved),
      avgProductivityGainPct,
      avgAiCodePct,
      avgSatisfaction,
      deliverySpeedupMultiplier,

      // Platform snapshot data
      totalLocAccepted,
      combinedActiveUsers: combinedActiveUsersActual,
      latestWeek,
      latestCopilot,
      latestClaude,
      combinedAiPrPct,
      agentModeAdoptionPct,

      // Business impact
      hourlyRateGbp,
      costSavingsGbp,
      claudeTotalCostUsd: round2(claudeTotalCostUsd),
      copilotMonthlyCostUsd: round2(copilotMonthlyCostUsd),
      totalToolCostUsd,
      roi,

      // Breakdowns
      byUseCase,
      byTeam,
      byDeveloper,
      byTool,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to compute dashboard metrics' });
  }
});

// GET /api/dashboard/trends — weekly trend data for charts
router.get('/trends', async (_req: Request, res: Response) => {
  try {
    const [allTasks, allSnapshots] = await Promise.all([
      prisma.task.findMany({ orderBy: { date: 'asc' } }),
      prisma.platformSnapshot.findMany({ orderBy: { weekStarting: 'asc' } }),
    ]);

    // Group tasks by ISO week (Monday)
    function getWeekStart(dateStr: string): string {
      const date = new Date(dateStr);
      const day = date.getDay(); // 0=Sun, 1=Mon...
      const diff = (day === 0 ? -6 : 1 - day);
      const monday = new Date(date);
      monday.setDate(date.getDate() + diff);
      return monday.toISOString().slice(0, 10);
    }

    const tasksByWeek: Record<
      string,
      { hoursSaved: number; totalGain: number; count: number; completed: number }
    > = {};

    allTasks.forEach((t) => {
      const week = getWeekStart(t.date);
      if (!tasksByWeek[week]) {
        tasksByWeek[week] = { hoursSaved: 0, totalGain: 0, count: 0, completed: 0 };
      }
      if (t.status === 'Completed') {
        tasksByWeek[week].hoursSaved += t.estimatedHours - t.actualHours;
        tasksByWeek[week].totalGain +=
          ((t.estimatedHours - t.actualHours) / t.estimatedHours) * 100;
        tasksByWeek[week].completed += 1;
      }
      tasksByWeek[week].count += 1;
    });

    // Group snapshots by week + platform
    const snapshotsByWeek: Record<
      string,
      {
        copilotAcceptance: number | null;
        claudeAcceptance: number | null;
        copilotActiveUsers: number | null;
        claudeActiveUsers: number | null;
        copilotAiPrPct: number | null;
        claudeAiPrPct: number | null;
      }
    > = {};

    allSnapshots.forEach((s) => {
      if (!snapshotsByWeek[s.weekStarting]) {
        snapshotsByWeek[s.weekStarting] = {
          copilotAcceptance: null,
          claudeAcceptance: null,
          copilotActiveUsers: null,
          claudeActiveUsers: null,
          copilotAiPrPct: null,
          claudeAiPrPct: null,
        };
      }
      const entry = snapshotsByWeek[s.weekStarting];
      if (s.platform === 'GitHub Copilot') {
        entry.copilotAcceptance = s.acceptanceRatePct ?? null;
        entry.copilotActiveUsers = s.activeUsers;
        entry.copilotAiPrPct = s.aiAssistedPrPct ?? null;
      } else if (s.platform === 'Claude Code') {
        entry.claudeAcceptance = s.acceptanceRatePct ?? null;
        entry.claudeActiveUsers = s.activeUsers;
        entry.claudeAiPrPct = s.aiAssistedPrPct ?? null;
      }
    });

    // Merge all weeks
    const allWeeks = [
      ...new Set([...Object.keys(tasksByWeek), ...Object.keys(snapshotsByWeek)]),
    ].sort();

    const trends = allWeeks.map((week) => {
      const tasks = tasksByWeek[week];
      const snaps = snapshotsByWeek[week];
      return {
        week,
        hoursSaved: tasks ? Math.round(tasks.hoursSaved * 10) / 10 : 0,
        avgProductivityGainPct:
          tasks && tasks.completed > 0
            ? Math.round(tasks.totalGain / tasks.completed)
            : null,
        tasksCompleted: tasks?.completed ?? 0,
        copilotAcceptanceRate: snaps?.copilotAcceptance ?? null,
        claudeAcceptanceRate: snaps?.claudeAcceptance ?? null,
        copilotActiveUsers: snaps?.copilotActiveUsers ?? null,
        claudeActiveUsers: snaps?.claudeActiveUsers ?? null,
        copilotAiPrPct: snaps?.copilotAiPrPct ?? null,
        claudeAiPrPct: snaps?.claudeAiPrPct ?? null,
      };
    });

    res.json(trends);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to compute trends' });
  }
});

export default router;

import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';

const router = Router();

function calcAcceptanceRate(accepted?: number | null, total?: number | null): number | null {
  if (accepted != null && total != null && total > 0) {
    return Math.round((accepted / total) * 1000) / 10;
  }
  return null;
}

function calcAiPrPct(prsAi?: number | null, totalPrs?: number | null): number | null {
  if (prsAi != null && totalPrs != null && totalPrs > 0) {
    return Math.round((prsAi / totalPrs) * 1000) / 10;
  }
  return null;
}

// GET /api/snapshots
router.get('/', async (req: Request, res: Response) => {
  try {
    const { platform, from, to } = req.query as Record<string, string>;

    const snapshots = await prisma.platformSnapshot.findMany({
      where: {
        ...(platform ? { platform } : {}),
        ...(from || to
          ? {
              weekStarting: {
                ...(from ? { gte: from } : {}),
                ...(to ? { lte: to } : {}),
              },
            }
          : {}),
      },
      orderBy: [{ weekStarting: 'desc' }, { platform: 'asc' }],
    });

    // Enrich derived fields for any missing ones
    const enriched = snapshots.map((s) => ({
      ...s,
      acceptanceRatePct:
        s.acceptanceRatePct ??
        calcAcceptanceRate(s.acceptedSuggestions, s.totalSuggestions),
      aiAssistedPrPct:
        s.aiAssistedPrPct ??
        calcAiPrPct(s.prsWithAiAssistance, s.totalPrsMerged),
    }));

    res.json(enriched);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch snapshots' });
  }
});

// POST /api/snapshots
router.post('/', async (req: Request, res: Response) => {
  try {
    const body = req.body;

    if (!body.weekStarting || !body.platform || body.activeUsers == null) {
      res.status(400).json({ error: 'weekStarting, platform, and activeUsers are required' });
      return;
    }

    // Auto-calculate derived fields if not provided
    const acceptanceRatePct =
      body.acceptanceRatePct ??
      calcAcceptanceRate(body.acceptedSuggestions, body.totalSuggestions);

    const aiAssistedPrPct =
      body.aiAssistedPrPct ??
      calcAiPrPct(body.prsWithAiAssistance, body.totalPrsMerged);

    const snapshot = await prisma.platformSnapshot.create({
      data: {
        weekStarting: body.weekStarting,
        platform: body.platform,
        activeUsers: parseInt(body.activeUsers, 10),
        totalSuggestions: body.totalSuggestions != null ? parseInt(body.totalSuggestions, 10) : null,
        acceptedSuggestions:
          body.acceptedSuggestions != null ? parseInt(body.acceptedSuggestions, 10) : null,
        acceptanceRatePct: acceptanceRatePct != null ? parseFloat(String(acceptanceRatePct)) : null,
        linesOfCodeSuggested:
          body.linesOfCodeSuggested != null ? parseInt(body.linesOfCodeSuggested, 10) : null,
        linesOfCodeAccepted:
          body.linesOfCodeAccepted != null ? parseInt(body.linesOfCodeAccepted, 10) : null,
        prsWithAiAssistance:
          body.prsWithAiAssistance != null ? parseInt(body.prsWithAiAssistance, 10) : null,
        totalPrsMerged: body.totalPrsMerged != null ? parseInt(body.totalPrsMerged, 10) : null,
        aiAssistedPrPct: aiAssistedPrPct != null ? parseFloat(String(aiAssistedPrPct)) : null,
        commitsByAi: body.commitsByAi != null ? parseInt(body.commitsByAi, 10) : null,
        agentModeSessions:
          body.agentModeSessions != null ? parseInt(body.agentModeSessions, 10) : null,
        totalSessions: body.totalSessions != null ? parseInt(body.totalSessions, 10) : null,
        avgTokenCostUsd:
          body.avgTokenCostUsd != null ? parseFloat(body.avgTokenCostUsd) : null,
        notes: body.notes ?? null,
      },
    });

    res.status(201).json(snapshot);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create snapshot' });
  }
});

// PUT /api/snapshots/:id
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) {
      res.status(400).json({ error: 'Invalid snapshot ID' });
      return;
    }

    const body = req.body;

    // Recalculate derived fields if sources are being updated
    const acceptanceRatePct =
      body.acceptanceRatePct ??
      calcAcceptanceRate(body.acceptedSuggestions, body.totalSuggestions);

    const aiAssistedPrPct =
      body.aiAssistedPrPct ??
      calcAiPrPct(body.prsWithAiAssistance, body.totalPrsMerged);

    const snapshot = await prisma.platformSnapshot.update({
      where: { id },
      data: {
        ...(body.weekStarting !== undefined ? { weekStarting: body.weekStarting } : {}),
        ...(body.platform !== undefined ? { platform: body.platform } : {}),
        ...(body.activeUsers != null ? { activeUsers: parseInt(body.activeUsers, 10) } : {}),
        ...(body.totalSuggestions != null
          ? { totalSuggestions: parseInt(body.totalSuggestions, 10) }
          : {}),
        ...(body.acceptedSuggestions != null
          ? { acceptedSuggestions: parseInt(body.acceptedSuggestions, 10) }
          : {}),
        ...(acceptanceRatePct != null
          ? { acceptanceRatePct: parseFloat(String(acceptanceRatePct)) }
          : {}),
        ...(body.linesOfCodeSuggested != null
          ? { linesOfCodeSuggested: parseInt(body.linesOfCodeSuggested, 10) }
          : {}),
        ...(body.linesOfCodeAccepted != null
          ? { linesOfCodeAccepted: parseInt(body.linesOfCodeAccepted, 10) }
          : {}),
        ...(body.prsWithAiAssistance != null
          ? { prsWithAiAssistance: parseInt(body.prsWithAiAssistance, 10) }
          : {}),
        ...(body.totalPrsMerged != null
          ? { totalPrsMerged: parseInt(body.totalPrsMerged, 10) }
          : {}),
        ...(aiAssistedPrPct != null
          ? { aiAssistedPrPct: parseFloat(String(aiAssistedPrPct)) }
          : {}),
        ...(body.commitsByAi != null ? { commitsByAi: parseInt(body.commitsByAi, 10) } : {}),
        ...(body.agentModeSessions != null
          ? { agentModeSessions: parseInt(body.agentModeSessions, 10) }
          : {}),
        ...(body.totalSessions != null
          ? { totalSessions: parseInt(body.totalSessions, 10) }
          : {}),
        ...(body.avgTokenCostUsd != null
          ? { avgTokenCostUsd: parseFloat(body.avgTokenCostUsd) }
          : {}),
        ...(body.notes !== undefined ? { notes: body.notes } : {}),
      },
    });

    res.json(snapshot);
  } catch (err: unknown) {
    console.error(err);
    if (
      typeof err === 'object' &&
      err !== null &&
      'code' in err &&
      (err as { code: string }).code === 'P2025'
    ) {
      res.status(404).json({ error: 'Snapshot not found' });
      return;
    }
    res.status(500).json({ error: 'Failed to update snapshot' });
  }
});

// DELETE /api/snapshots/:id
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) {
      res.status(400).json({ error: 'Invalid snapshot ID' });
      return;
    }
    await prisma.platformSnapshot.delete({ where: { id } });
    res.status(204).send();
  } catch (err: unknown) {
    console.error(err);
    if (
      typeof err === 'object' &&
      err !== null &&
      'code' in err &&
      (err as { code: string }).code === 'P2025'
    ) {
      res.status(404).json({ error: 'Snapshot not found' });
      return;
    }
    res.status(500).json({ error: 'Failed to delete snapshot' });
  }
});

export default router;

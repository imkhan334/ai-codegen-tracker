import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';

const router = Router();

// GET /api/tasks — list with optional filters
router.get('/', async (req: Request, res: Response) => {
  try {
    const { team, developer, tool, status, from, to } = req.query as Record<string, string>;

    const tasks = await prisma.task.findMany({
      where: {
        ...(team ? { team } : {}),
        ...(developer ? { developerName: { contains: developer } } : {}),
        ...(tool ? { toolUsed: tool } : {}),
        ...(status ? { status } : {}),
        ...(from || to
          ? {
              date: {
                ...(from ? { gte: from } : {}),
                ...(to ? { lte: to } : {}),
              },
            }
          : {}),
      },
      orderBy: { date: 'desc' },
    });

    res.json(tasks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// GET /api/tasks/developers — unique developer names for autocomplete
router.get('/developers', async (_req: Request, res: Response) => {
  try {
    const tasks = await prisma.task.findMany({
      select: { developerName: true },
      distinct: ['developerName'],
      orderBy: { developerName: 'asc' },
    });
    res.json(tasks.map((t) => t.developerName));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch developer names' });
  }
});

// POST /api/tasks — create a task
router.post('/', async (req: Request, res: Response) => {
  try {
    const {
      date,
      developerName,
      team,
      taskDescription,
      jiraTicket,
      useCase,
      toolUsed,
      estimatedHours,
      actualHours,
      aiGeneratedCodePct,
      developerSatisfaction,
      status,
      notes,
    } = req.body;

    if (!date || !developerName || !team || !taskDescription || !useCase || !toolUsed) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    const task = await prisma.task.create({
      data: {
        date,
        developerName,
        team,
        taskDescription,
        jiraTicket: jiraTicket ?? null,
        useCase,
        toolUsed,
        estimatedHours: parseFloat(estimatedHours),
        actualHours: parseFloat(actualHours),
        aiGeneratedCodePct: parseInt(aiGeneratedCodePct, 10),
        developerSatisfaction: parseInt(developerSatisfaction, 10),
        status,
        notes: notes ?? null,
      },
    });

    res.status(201).json(task);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// PUT /api/tasks/:id — update a task
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) {
      res.status(400).json({ error: 'Invalid task ID' });
      return;
    }

    const {
      date,
      developerName,
      team,
      taskDescription,
      jiraTicket,
      useCase,
      toolUsed,
      estimatedHours,
      actualHours,
      aiGeneratedCodePct,
      developerSatisfaction,
      status,
      notes,
    } = req.body;

    const task = await prisma.task.update({
      where: { id },
      data: {
        ...(date !== undefined ? { date } : {}),
        ...(developerName !== undefined ? { developerName } : {}),
        ...(team !== undefined ? { team } : {}),
        ...(taskDescription !== undefined ? { taskDescription } : {}),
        ...(jiraTicket !== undefined ? { jiraTicket } : {}),
        ...(useCase !== undefined ? { useCase } : {}),
        ...(toolUsed !== undefined ? { toolUsed } : {}),
        ...(estimatedHours !== undefined ? { estimatedHours: parseFloat(estimatedHours) } : {}),
        ...(actualHours !== undefined ? { actualHours: parseFloat(actualHours) } : {}),
        ...(aiGeneratedCodePct !== undefined
          ? { aiGeneratedCodePct: parseInt(aiGeneratedCodePct, 10) }
          : {}),
        ...(developerSatisfaction !== undefined
          ? { developerSatisfaction: parseInt(developerSatisfaction, 10) }
          : {}),
        ...(status !== undefined ? { status } : {}),
        ...(notes !== undefined ? { notes } : {}),
      },
    });

    res.json(task);
  } catch (err: unknown) {
    console.error(err);
    if (
      typeof err === 'object' &&
      err !== null &&
      'code' in err &&
      (err as { code: string }).code === 'P2025'
    ) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }
    res.status(500).json({ error: 'Failed to update task' });
  }
});

// DELETE /api/tasks/:id — delete a task
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) {
      res.status(400).json({ error: 'Invalid task ID' });
      return;
    }
    await prisma.task.delete({ where: { id } });
    res.status(204).send();
  } catch (err: unknown) {
    console.error(err);
    if (
      typeof err === 'object' &&
      err !== null &&
      'code' in err &&
      (err as { code: string }).code === 'P2025'
    ) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

export default router;

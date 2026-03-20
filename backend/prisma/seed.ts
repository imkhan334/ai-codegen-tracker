import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clear existing data
  await prisma.platformSnapshot.deleteMany();
  await prisma.task.deleteMany();
  await prisma.weeklySummary.deleteMany();

  // Seed tasks
  await prisma.task.createMany({
    data: [
      {
        date: '2026-03-10',
        developerName: 'Hamza',
        team: 'Automation',
        taskDescription: 'Automate invoice validation E2E tests',
        useCase: 'Test Case Generation',
        toolUsed: 'Claude Code',
        estimatedHours: 16,
        actualHours: 5,
        aiGeneratedCodePct: 75,
        developerSatisfaction: 5,
        status: 'Completed',
        notes:
          'Claude Code agentic mode handled 80% of Playwright test scaffolding. Used /edit for bulk file creation.',
      },
      {
        date: '2026-03-12',
        developerName: 'Hamza',
        team: 'Automation',
        taskDescription: 'Refactor job scheduling API test suite',
        useCase: 'Code Refactoring',
        toolUsed: 'Claude Code',
        estimatedHours: 12,
        actualHours: 4,
        aiGeneratedCodePct: 65,
        developerSatisfaction: 4,
        status: 'Completed',
        notes:
          'Claude Code understood existing patterns well after providing CLAUDE.md context file. Suggestion accept rate was high.',
      },
      {
        date: '2026-03-14',
        developerName: 'Ali',
        team: 'Automation',
        taskDescription: 'Add unit tests for payment processing module',
        useCase: 'Test Case Generation',
        toolUsed: 'GitHub Copilot',
        estimatedHours: 20,
        actualHours: 8,
        aiGeneratedCodePct: 60,
        developerSatisfaction: 4,
        status: 'Completed',
        notes:
          'Copilot agent mode generated most happy-path tests. Needed manual fixes for edge cases involving currency conversion.',
      },
      {
        date: '2026-03-17',
        developerName: 'Ali',
        team: 'Automation',
        taskDescription: 'Document REST API endpoints for mobile team',
        useCase: 'Codebase Documentation',
        toolUsed: 'Claude Code',
        estimatedHours: 8,
        actualHours: 2,
        aiGeneratedCodePct: 85,
        developerSatisfaction: 5,
        status: 'Completed',
        notes:
          'Claude Code generated comprehensive Swagger/OpenAPI docs directly from codebase. Highest AI generation rate so far.',
      },
      {
        date: '2026-03-19',
        developerName: 'Hamza',
        team: 'Automation',
        taskDescription: 'Debug flaky CI pipeline test failures',
        useCase: 'Debugging/Error Fixing',
        toolUsed: 'GitHub Copilot',
        estimatedHours: 6,
        actualHours: 3,
        aiGeneratedCodePct: 40,
        developerSatisfaction: 3,
        status: 'In Progress',
        notes:
          'Copilot helpful for identifying patterns in test logs but root cause needed manual investigation. Agent mode less useful here.',
      },
    ],
  });

  // Seed platform snapshots
  await prisma.platformSnapshot.createMany({
    data: [
      {
        weekStarting: '2026-03-10',
        platform: 'GitHub Copilot',
        activeUsers: 2,
        totalSuggestions: 340,
        acceptedSuggestions: 180,
        acceptanceRatePct: 52.9,
        linesOfCodeSuggested: 1200,
        linesOfCodeAccepted: 580,
        prsWithAiAssistance: 4,
        totalPrsMerged: 6,
        aiAssistedPrPct: 66.7,
        agentModeSessions: 8,
        totalSessions: 45,
        notes: 'First full week of tracked Copilot usage for automation team',
      },
      {
        weekStarting: '2026-03-10',
        platform: 'Claude Code',
        activeUsers: 2,
        totalSuggestions: 210,
        acceptedSuggestions: 145,
        acceptanceRatePct: 69.0,
        linesOfCodeSuggested: 890,
        linesOfCodeAccepted: 620,
        prsWithAiAssistance: 5,
        totalPrsMerged: 6,
        aiAssistedPrPct: 83.3,
        commitsByAi: 12,
        agentModeSessions: 15,
        totalSessions: 32,
        avgTokenCostUsd: 2.40,
        notes:
          'Higher acceptance rate than Copilot. Claude Code sessions tend to be longer but more productive.',
      },
      {
        weekStarting: '2026-03-17',
        platform: 'GitHub Copilot',
        activeUsers: 2,
        totalSuggestions: 410,
        acceptedSuggestions: 230,
        acceptanceRatePct: 56.1,
        linesOfCodeSuggested: 1450,
        linesOfCodeAccepted: 720,
        prsWithAiAssistance: 5,
        totalPrsMerged: 7,
        aiAssistedPrPct: 71.4,
        agentModeSessions: 12,
        totalSessions: 52,
        notes: 'Acceptance rate improving as team learns better prompting',
      },
      {
        weekStarting: '2026-03-17',
        platform: 'Claude Code',
        activeUsers: 2,
        totalSuggestions: 280,
        acceptedSuggestions: 198,
        acceptanceRatePct: 70.7,
        linesOfCodeSuggested: 1100,
        linesOfCodeAccepted: 780,
        prsWithAiAssistance: 6,
        totalPrsMerged: 7,
        aiAssistedPrPct: 85.7,
        commitsByAi: 18,
        agentModeSessions: 20,
        totalSessions: 38,
        avgTokenCostUsd: 2.15,
        notes:
          'Token cost per session decreasing as team gets better at context management',
      },
    ],
  });

  const taskCount = await prisma.task.count();
  const snapshotCount = await prisma.platformSnapshot.count();
  console.log(`✅ Seeded ${taskCount} tasks and ${snapshotCount} platform snapshots`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

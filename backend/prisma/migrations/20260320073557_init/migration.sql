-- CreateTable
CREATE TABLE "Task" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "date" TEXT NOT NULL,
    "developerName" TEXT NOT NULL,
    "team" TEXT NOT NULL,
    "taskDescription" TEXT NOT NULL,
    "jiraTicket" TEXT,
    "useCase" TEXT NOT NULL,
    "toolUsed" TEXT NOT NULL,
    "estimatedHours" REAL NOT NULL,
    "actualHours" REAL NOT NULL,
    "aiGeneratedCodePct" INTEGER NOT NULL,
    "developerSatisfaction" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "PlatformSnapshot" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "weekStarting" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "activeUsers" INTEGER NOT NULL,
    "totalSuggestions" INTEGER,
    "acceptedSuggestions" INTEGER,
    "acceptanceRatePct" REAL,
    "linesOfCodeSuggested" INTEGER,
    "linesOfCodeAccepted" INTEGER,
    "prsWithAiAssistance" INTEGER,
    "totalPrsMerged" INTEGER,
    "aiAssistedPrPct" REAL,
    "commitsByAi" INTEGER,
    "agentModeSessions" INTEGER,
    "totalSessions" INTEGER,
    "avgTokenCostUsd" REAL,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "WeeklySummary" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "weekStarting" TEXT NOT NULL,
    "totalHoursSaved" REAL NOT NULL,
    "totalTasksCompleted" INTEGER NOT NULL,
    "avgProductivityGainPct" REAL NOT NULL,
    "combinedActiveUsers" INTEGER NOT NULL,
    "combinedAcceptanceRatePct" REAL NOT NULL,
    "combinedAiAssistedPrPct" REAL NOT NULL,
    "estimatedCostSavingsGbp" REAL NOT NULL,
    "deliverySpeedupMultiplier" REAL NOT NULL,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

import { useEffect, useState } from 'react';
import { getDashboard, getDashboardTrends } from '../api/client';
import type { DashboardData, TrendPoint } from '../types';
import MetricCard from '../components/MetricCard';
import ProgressBar from '../components/ProgressBar';
import TrendLineChart from '../components/TrendLineChart';

function fmt(n: number | null | undefined, decimals = 1): string {
  if (n == null) return '—';
  return n.toFixed(decimals);
}

function SectionHeader({
  title,
  subtitle,
  color,
}: {
  title: string;
  subtitle: string;
  color: string;
}) {
  return (
    <div className={`border-l-4 ${color} pl-4 mb-4`}>
      <h2 className="text-lg font-bold text-gray-800">{title}</h2>
      <p className="text-sm text-gray-500">{subtitle}</p>
    </div>
  );
}

export default function VistaDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [trends, setTrends] = useState<TrendPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([getDashboard(), getDashboardTrends()])
      .then(([d, t]) => {
        setData(d);
        setTrends(t);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400">
        Loading dashboard…
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 text-red-600">
        Failed to load dashboard: {error}
      </div>
    );
  }

  const trendData = trends as unknown as Record<string, unknown>[];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold" style={{ color: '#1a3a5c' }}>
          Joblogic AI Code Gen Impact Tracker
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Aligned with Vista AI Impact Metrics Framework · Last updated:{' '}
          {new Date().toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </p>
      </div>

      {/* ── UTILIZATION IMPACT ──────────────────────────────────────────────── */}
      <section className="mb-10">
        <SectionHeader
          title="Utilization Impact"
          subtitle="Is AI deeply embedded across the SDLC?"
          color="border-blue-500"
        />

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
          <MetricCard
            pillar="utilization"
            title="Total Active Developers"
            value={data.combinedActiveUsers}
            subtitle="Combined across both platforms (latest week)"
          />
          <MetricCard
            pillar="utilization"
            title="Tasks Logged"
            value={`${data.totalTasksCompleted} / ${data.totalTasksLogged}`}
            subtitle="Completed / Total"
          />
          <MetricCard
            pillar="utilization"
            title="Copilot Acceptance Rate"
            value={
              data.latestCopilot?.acceptanceRatePct != null
                ? `${fmt(data.latestCopilot.acceptanceRatePct)}%`
                : '—'
            }
            subtitle={
              data.latestCopilot
                ? `Week of ${data.latestCopilot.weekStarting}`
                : 'No data yet'
            }
          />
          <MetricCard
            pillar="utilization"
            title="Claude Code Acceptance Rate"
            value={
              data.latestClaude?.acceptanceRatePct != null
                ? `${fmt(data.latestClaude.acceptanceRatePct)}%`
                : '—'
            }
            subtitle={
              data.latestClaude
                ? `Week of ${data.latestClaude.weekStarting}`
                : 'No data yet'
            }
          />
          <MetricCard
            pillar="utilization"
            title="AI-Assisted PR %"
            value={
              data.combinedAiPrPct != null ? `${fmt(data.combinedAiPrPct)}%` : '—'
            }
            subtitle="Combined platforms, latest week"
          />
          <MetricCard
            pillar="utilization"
            title="Agent Mode Adoption"
            value={
              data.agentModeAdoptionPct != null
                ? `${fmt(data.agentModeAdoptionPct)}%`
                : '—'
            }
            subtitle="Agent sessions / total sessions"
          />
        </div>

        {/* Platform comparison table */}
        {(data.latestCopilot || data.latestClaude) && (
          <div className="bg-white rounded-lg shadow-sm p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">
              Platform Comparison — Latest Week ({data.latestWeek ?? '—'})
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 text-xs uppercase tracking-wide">
                    <th className="pb-2 pr-4">Metric</th>
                    <th className="pb-2 pr-4 text-blue-600">GitHub Copilot</th>
                    <th className="pb-2 text-orange-600">Claude Code</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {[
                    {
                      label: 'Active Users',
                      copilot: data.latestCopilot?.activeUsers ?? '—',
                      claude: data.latestClaude?.activeUsers ?? '—',
                    },
                    {
                      label: 'Acceptance Rate',
                      copilot:
                        data.latestCopilot?.acceptanceRatePct != null
                          ? `${fmt(data.latestCopilot.acceptanceRatePct)}%`
                          : '—',
                      claude:
                        data.latestClaude?.acceptanceRatePct != null
                          ? `${fmt(data.latestClaude.acceptanceRatePct)}%`
                          : '—',
                    },
                    {
                      label: 'LoC Accepted',
                      copilot: data.latestCopilot?.linesOfCodeAccepted ?? '—',
                      claude: data.latestClaude?.linesOfCodeAccepted ?? '—',
                    },
                    {
                      label: 'PRs with AI Assistance',
                      copilot:
                        data.latestCopilot?.prsWithAiAssistance != null
                          ? `${data.latestCopilot.prsWithAiAssistance} / ${data.latestCopilot.totalPrsMerged}`
                          : '—',
                      claude:
                        data.latestClaude?.prsWithAiAssistance != null
                          ? `${data.latestClaude.prsWithAiAssistance} / ${data.latestClaude.totalPrsMerged}`
                          : '—',
                    },
                    {
                      label: 'Agent Sessions',
                      copilot:
                        data.latestCopilot?.agentModeSessions != null
                          ? `${data.latestCopilot.agentModeSessions} / ${data.latestCopilot.totalSessions}`
                          : '—',
                      claude:
                        data.latestClaude?.agentModeSessions != null
                          ? `${data.latestClaude.agentModeSessions} / ${data.latestClaude.totalSessions}`
                          : '—',
                    },
                  ].map((row) => (
                    <tr key={row.label}>
                      <td className="py-2 pr-4 text-gray-600">{row.label}</td>
                      <td className="py-2 pr-4 font-medium text-gray-800">
                        {row.copilot}
                      </td>
                      <td className="py-2 font-medium text-gray-800">{row.claude}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* ── PRODUCTIVITY IMPACT ─────────────────────────────────────────────── */}
      <section className="mb-10">
        <SectionHeader
          title="Productivity Impact"
          subtitle="Is AI improving delivery speed and quality?"
          color="border-orange-500"
        />

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          <MetricCard
            pillar="productivity"
            title="Avg Productivity Gain"
            value={`${fmt(data.avgProductivityGainPct)}%`}
            subtitle="Across all completed tasks"
          />
          <MetricCard
            pillar="productivity"
            title="Total Hours Saved"
            value={`${fmt(data.totalHoursSaved)}h`}
            subtitle="Estimated − Actual (completed tasks)"
          />
          <MetricCard
            pillar="productivity"
            title="Avg AI-Generated Code"
            value={`${fmt(data.avgAiCodePct)}%`}
            subtitle="Self-reported by developers"
          />
          <MetricCard
            pillar="productivity"
            title="Total LoC with AI"
            value={data.totalLocAccepted.toLocaleString()}
            subtitle="Lines accepted across both platforms"
          />
          <MetricCard
            pillar="productivity"
            title="Tasks Completed"
            value={data.totalTasksCompleted}
            subtitle={`of ${data.totalTasksLogged} logged`}
          />
          <MetricCard
            pillar="productivity"
            title="Developer Satisfaction"
            value={`${fmt(data.avgSatisfaction)} / 5`}
            subtitle="Average rating across all tasks"
          />
        </div>

        {/* Breakdowns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* By Use Case */}
          <div className="bg-white rounded-lg shadow-sm p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">
              Productivity by Use Case
            </h3>
            {data.byUseCase.length === 0 ? (
              <p className="text-sm text-gray-400">No completed tasks yet</p>
            ) : (
              data.byUseCase.map((item) => (
                <ProgressBar
                  key={item.label}
                  label={item.label}
                  value={item.avgProductivityGainPct}
                  max={100}
                  color="#f97316"
                  subLabel={`${item.taskCount} task${item.taskCount !== 1 ? 's' : ''}`}
                />
              ))
            )}
          </div>

          {/* By Developer */}
          <div className="bg-white rounded-lg shadow-sm p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">
              Productivity by Developer
            </h3>
            {data.byDeveloper.length === 0 ? (
              <p className="text-sm text-gray-400">No completed tasks yet</p>
            ) : (
              data.byDeveloper.map((item) => (
                <ProgressBar
                  key={item.label}
                  label={item.label}
                  value={item.avgProductivityGainPct}
                  max={100}
                  color="#f97316"
                  subLabel={`${fmt(item.hoursSaved, 1)}h saved`}
                />
              ))
            )}
          </div>

          {/* By Tool */}
          <div className="bg-white rounded-lg shadow-sm p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">
              Productivity by Tool
            </h3>
            {data.byTool.length === 0 ? (
              <p className="text-sm text-gray-400">No completed tasks yet</p>
            ) : (
              data.byTool.map((item) => (
                <ProgressBar
                  key={item.label}
                  label={item.label}
                  value={item.avgProductivityGainPct}
                  max={100}
                  color={item.label === 'GitHub Copilot' ? '#2563eb' : '#f97316'}
                  subLabel={`${item.taskCount} task${item.taskCount !== 1 ? 's' : ''}`}
                />
              ))
            )}
          </div>

          {/* By Team */}
          <div className="bg-white rounded-lg shadow-sm p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">
              Hours Saved by Team
            </h3>
            {data.byTeam.length === 0 ? (
              <p className="text-sm text-gray-400">No completed tasks yet</p>
            ) : (
              data.byTeam.map((item) => (
                <ProgressBar
                  key={item.label}
                  label={item.label}
                  value={item.hoursSaved}
                  max={Math.max(...data.byTeam.map((t) => t.hoursSaved), 1)}
                  suffix="h"
                  color="#1a3a5c"
                  subLabel={`${fmt(item.avgProductivityGainPct)}% faster`}
                />
              ))
            )}
          </div>
        </div>
      </section>

      {/* ── BUSINESS IMPACT ─────────────────────────────────────────────────── */}
      <section className="mb-10">
        <SectionHeader
          title="Business Impact"
          subtitle="Is AI driving tangible value?"
          color="border-green-500"
        />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <MetricCard
            pillar="business"
            title="Estimated Cost Savings"
            value={`£${fmt(data.costSavingsGbp, 0)}`}
            subtitle={`@ £${data.hourlyRateGbp}/hr blended rate`}
          />
          <MetricCard
            pillar="business"
            title="Delivery Speedup"
            value={
              data.deliverySpeedupMultiplier > 0
                ? `${fmt(data.deliverySpeedupMultiplier)}×`
                : '—'
            }
            subtitle="Estimated ÷ Actual hours"
          />
          <MetricCard
            pillar="business"
            title="AI Tool Cost"
            value={`$${fmt(data.totalToolCostUsd, 0)}`}
            subtitle={`Claude $${fmt(data.claudeTotalCostUsd, 0)} + Copilot $${fmt(data.copilotMonthlyCostUsd, 0)}/mo`}
          />
          <MetricCard
            pillar="business"
            title="ROI"
            value={data.roi != null ? `${fmt(data.roi, 1)}×` : '—'}
            subtitle="Cost savings ÷ tool spend"
          />
        </div>
      </section>

      {/* ── TREND CHARTS ────────────────────────────────────────────────────── */}
      {trends.length > 0 && (
        <section className="mb-10">
          <SectionHeader
            title="Trends Over Time"
            subtitle="Weekly progression across key metrics"
            color="border-gray-400"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Hours saved trend */}
            <div className="bg-white rounded-lg shadow-sm p-5">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">
                Weekly Hours Saved
              </h3>
              <TrendLineChart
                data={trendData}
                series={[{ dataKey: 'hoursSaved', name: 'Hours Saved', color: '#1a3a5c' }]}
                yUnit="h"
              />
            </div>

            {/* Acceptance rate trend */}
            <div className="bg-white rounded-lg shadow-sm p-5">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">
                Acceptance Rate by Platform
              </h3>
              <TrendLineChart
                data={trendData}
                series={[
                  {
                    dataKey: 'copilotAcceptanceRate',
                    name: 'GitHub Copilot',
                    color: '#2563eb',
                  },
                  {
                    dataKey: 'claudeAcceptanceRate',
                    name: 'Claude Code',
                    color: '#f97316',
                  },
                ]}
                yUnit="%"
              />
            </div>

            {/* Active users trend */}
            <div className="bg-white rounded-lg shadow-sm p-5">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">
                Weekly Active Users by Platform
              </h3>
              <TrendLineChart
                data={trendData}
                series={[
                  {
                    dataKey: 'copilotActiveUsers',
                    name: 'GitHub Copilot',
                    color: '#2563eb',
                  },
                  {
                    dataKey: 'claudeActiveUsers',
                    name: 'Claude Code',
                    color: '#f97316',
                  },
                ]}
                yUnit=""
              />
            </div>

            {/* AI-assisted PR % trend */}
            <div className="bg-white rounded-lg shadow-sm p-5">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">
                AI-Assisted PR % by Platform
              </h3>
              <TrendLineChart
                data={trendData}
                series={[
                  {
                    dataKey: 'copilotAiPrPct',
                    name: 'GitHub Copilot',
                    color: '#2563eb',
                  },
                  {
                    dataKey: 'claudeAiPrPct',
                    name: 'Claude Code',
                    color: '#f97316',
                  },
                ]}
                yUnit="%"
              />
            </div>
          </div>
        </section>
      )}

      {/* ── TOOL COMPARISON ─────────────────────────────────────────────────── */}
      {(data.latestCopilot || data.latestClaude) && (
        <section className="mb-6">
          <SectionHeader
            title="Tool Comparison"
            subtitle="GitHub Copilot vs Claude Code — which works better for what?"
            color="border-purple-500"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Copilot card */}
            <div className="bg-white rounded-lg shadow-sm border-t-4 border-blue-500 p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                <h3 className="font-bold text-gray-800">GitHub Copilot</h3>
              </div>
              {data.latestCopilot ? (
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Acceptance Rate</dt>
                    <dd className="font-medium">
                      {fmt(data.latestCopilot.acceptanceRatePct)}%
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-500">LoC Accepted (latest wk)</dt>
                    <dd className="font-medium">
                      {data.latestCopilot.linesOfCodeAccepted?.toLocaleString() ?? '—'}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-500">PRs Assisted</dt>
                    <dd className="font-medium">
                      {data.latestCopilot.prsWithAiAssistance ?? '—'} /{' '}
                      {data.latestCopilot.totalPrsMerged ?? '—'}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Active Users</dt>
                    <dd className="font-medium">{data.latestCopilot.activeUsers}</dd>
                  </div>
                </dl>
              ) : (
                <p className="text-sm text-gray-400">No snapshot data yet</p>
              )}
              {data.byTool.find((t) => t.label === 'GitHub Copilot') && (
                <div className="mt-4 pt-3 border-t border-gray-100">
                  <p className="text-xs text-gray-500">
                    Best for:{' '}
                    <span className="font-medium text-gray-700">
                      Inline code completion, debugging
                    </span>
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Avg productivity gain:{' '}
                    <span className="font-medium text-blue-600">
                      {fmt(
                        data.byTool.find((t) => t.label === 'GitHub Copilot')
                          ?.avgProductivityGainPct
                      )}
                      %
                    </span>
                  </p>
                </div>
              )}
            </div>

            {/* Claude Code card */}
            <div className="bg-white rounded-lg shadow-sm border-t-4 border-orange-500 p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                <h3 className="font-bold text-gray-800">Claude Code</h3>
              </div>
              {data.latestClaude ? (
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Acceptance Rate</dt>
                    <dd className="font-medium">
                      {fmt(data.latestClaude.acceptanceRatePct)}%
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-500">LoC Accepted (latest wk)</dt>
                    <dd className="font-medium">
                      {data.latestClaude.linesOfCodeAccepted?.toLocaleString() ?? '—'}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-500">PRs Assisted</dt>
                    <dd className="font-medium">
                      {data.latestClaude.prsWithAiAssistance ?? '—'} /{' '}
                      {data.latestClaude.totalPrsMerged ?? '—'}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Avg Token Cost/Session</dt>
                    <dd className="font-medium">
                      {data.latestClaude.avgTokenCostUsd != null
                        ? `$${fmt(data.latestClaude.avgTokenCostUsd, 2)}`
                        : '—'}
                    </dd>
                  </div>
                </dl>
              ) : (
                <p className="text-sm text-gray-400">No snapshot data yet</p>
              )}
              {data.byTool.find((t) => t.label === 'Claude Code') && (
                <div className="mt-4 pt-3 border-t border-gray-100">
                  <p className="text-xs text-gray-500">
                    Best for:{' '}
                    <span className="font-medium text-gray-700">
                      Agentic tasks, docs, test generation
                    </span>
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Avg productivity gain:{' '}
                    <span className="font-medium text-orange-600">
                      {fmt(
                        data.byTool.find((t) => t.label === 'Claude Code')
                          ?.avgProductivityGainPct
                      )}
                      %
                    </span>
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

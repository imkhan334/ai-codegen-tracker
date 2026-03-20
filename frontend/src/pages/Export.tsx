export default function Export() {
  function download(path: string) {
    window.location.href = path;
  }

  const exports = [
    {
      title: 'Task Data (CSV)',
      description:
        'All manually logged tasks with columns: Date, Developer, Team, Task, Jira Ticket, Use Case, Tool, Estimated Hours, Actual Hours, Hours Saved, Productivity %, AI Generated %, Satisfaction, Status, Notes.',
      file: 'ai-tracker-tasks.csv',
      color: 'border-blue-500',
      icon: '📋',
      path: '/api/export/csv',
    },
    {
      title: 'Platform Snapshots (CSV)',
      description:
        'All weekly platform telemetry entries from GitHub Copilot and Claude Code dashboards, including acceptance rates, LoC, PRs, sessions, and token costs.',
      file: 'ai-tracker-snapshots.csv',
      color: 'border-orange-500',
      icon: '📡',
      path: '/api/export/snapshots-csv',
    },
    {
      title: 'Vista Summary Report (CSV)',
      description:
        'Executive-ready weekly summary combining task metrics and platform snapshots into one row per week. Columns: Week, Combined Active Users, Copilot Acceptance Rate %, Claude Code Acceptance Rate %, AI-Assisted PR %, Tasks Completed, Hours Saved, Productivity Gain %, Cost Savings (GBP), Delivery Speedup.',
      file: 'ai-tracker-vista-report.csv',
      color: 'border-green-500',
      icon: '📊',
      path: '/api/export/vista-report',
    },
  ];

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold" style={{ color: '#1a3a5c' }}>
          Export Data
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Download data in CSV format for reporting to Vista Equity or further analysis
        </p>
      </div>

      <div className="space-y-4">
        {exports.map(({ title, description, file, color, icon, path }) => (
          <div
            key={path}
            className={`bg-white rounded-lg shadow-sm border-l-4 ${color} p-5`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xl">{icon}</span>
                  <h2 className="font-semibold text-gray-800">{title}</h2>
                </div>
                <p className="text-sm text-gray-500 mb-2">{description}</p>
                <p className="text-xs text-gray-400">
                  Output file: <code className="bg-gray-100 px-1 rounded">{file}</code>
                </p>
              </div>
              <button
                onClick={() => download(path)}
                className="flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-lg text-white text-sm font-medium"
                style={{ backgroundColor: '#1a3a5c', border: 'none', cursor: 'pointer' }}
              >
                ⬇️ Download
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 p-4 bg-gray-50 rounded-lg border border-gray-200">
        <h3 className="text-sm font-semibold text-gray-700 mb-2">Tips for Vista reporting</h3>
        <ul className="text-xs text-gray-500 space-y-1 list-disc list-inside">
          <li>Use the <strong>Vista Summary Report</strong> for weekly executive updates — one row per week.</li>
          <li>The <strong>Task Data</strong> CSV provides developer-level detail for deep dives.</li>
          <li>
            The <strong>Platform Snapshots</strong> CSV shows platform telemetry useful for
            tool-vs-tool comparisons Vista tracks across portfolio companies.
          </li>
          <li>
            Cost savings use the configured hourly rate (default £50/hr) — update via the{' '}
            <code className="bg-white px-1 rounded border border-gray-200">HOURLY_RATE_GBP</code>{' '}
            environment variable.
          </li>
        </ul>
      </div>
    </div>
  );
}

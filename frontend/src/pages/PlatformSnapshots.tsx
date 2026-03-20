import { useEffect, useState } from 'react';
import { getSnapshots, createSnapshot, deleteSnapshot } from '../api/client';
import type { PlatformSnapshot } from '../types';

function getMostRecentMonday(): string {
  const d = new Date();
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d.toISOString().slice(0, 10);
}

interface SnapForm {
  weekStarting: string;
  platform: string;
  activeUsers: string;
  totalSuggestions: string;
  acceptedSuggestions: string;
  acceptanceRatePct: string;
  linesOfCodeSuggested: string;
  linesOfCodeAccepted: string;
  prsWithAiAssistance: string;
  totalPrsMerged: string;
  commitsByAi: string;
  agentModeSessions: string;
  totalSessions: string;
  avgTokenCostUsd: string;
  notes: string;
}

const defaultForm: SnapForm = {
  weekStarting: getMostRecentMonday(),
  platform: 'GitHub Copilot',
  activeUsers: '',
  totalSuggestions: '',
  acceptedSuggestions: '',
  acceptanceRatePct: '',
  linesOfCodeSuggested: '',
  linesOfCodeAccepted: '',
  prsWithAiAssistance: '',
  totalPrsMerged: '',
  commitsByAi: '',
  agentModeSessions: '',
  totalSessions: '',
  avgTokenCostUsd: '',
  notes: '',
};

function numOr(s: string): number | null {
  const n = parseFloat(s);
  return isNaN(n) ? null : n;
}

function intOr(s: string): number | null {
  const n = parseInt(s, 10);
  return isNaN(n) ? null : n;
}

function calcAcceptance(accepted: string, total: string): string {
  const a = parseFloat(accepted);
  const t = parseFloat(total);
  if (!isNaN(a) && !isNaN(t) && t > 0) {
    return ((a / t) * 100).toFixed(1);
  }
  return '';
}

function calcPrPct(prsAi: string, totalPrs: string): string {
  const a = parseFloat(prsAi);
  const t = parseFloat(totalPrs);
  if (!isNaN(a) && !isNaN(t) && t > 0) {
    return ((a / t) * 100).toFixed(1);
  }
  return '';
}

export default function PlatformSnapshots() {
  const [snapshots, setSnapshots] = useState<PlatformSnapshot[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<SnapForm>(defaultForm);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  function fetchSnapshots() {
    setLoading(true);
    getSnapshots()
      .then(setSnapshots)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    fetchSnapshots();
  }, []);

  function set(field: keyof SnapForm) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setForm((f) => ({ ...f, [field]: e.target.value }));
    };
  }

  // Auto-calculated previews
  const previewAcceptance = calcAcceptance(form.acceptedSuggestions, form.totalSuggestions);
  const previewAiPrPct = calcPrPct(form.prsWithAiAssistance, form.totalPrsMerged);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await createSnapshot({
        weekStarting: form.weekStarting,
        platform: form.platform,
        activeUsers: parseInt(form.activeUsers, 10),
        totalSuggestions: intOr(form.totalSuggestions),
        acceptedSuggestions: intOr(form.acceptedSuggestions),
        acceptanceRatePct: form.acceptanceRatePct ? numOr(form.acceptanceRatePct) : null,
        linesOfCodeSuggested: intOr(form.linesOfCodeSuggested),
        linesOfCodeAccepted: intOr(form.linesOfCodeAccepted),
        prsWithAiAssistance: intOr(form.prsWithAiAssistance),
        totalPrsMerged: intOr(form.totalPrsMerged),
        aiAssistedPrPct: null, // auto-calculated server-side
        commitsByAi: intOr(form.commitsByAi),
        agentModeSessions: intOr(form.agentModeSessions),
        totalSessions: intOr(form.totalSessions),
        avgTokenCostUsd: numOr(form.avgTokenCostUsd),
        notes: form.notes || null,
      });
      setSuccess(true);
      setForm({ ...defaultForm, weekStarting: getMostRecentMonday() });
      fetchSnapshots();
      setTimeout(() => setSuccess(false), 4000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save snapshot');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    try {
      await deleteSnapshot(id);
      setDeleteConfirm(null);
      fetchSnapshots();
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : 'Delete failed');
    }
  }

  // Group snapshots by week
  const byWeek: Record<string, { copilot?: PlatformSnapshot; claude?: PlatformSnapshot }> = {};
  snapshots.forEach((s) => {
    if (!byWeek[s.weekStarting]) byWeek[s.weekStarting] = {};
    if (s.platform === 'GitHub Copilot') byWeek[s.weekStarting].copilot = s;
    if (s.platform === 'Claude Code') byWeek[s.weekStarting].claude = s;
  });
  const weeks = Object.keys(byWeek).sort().reverse();

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold" style={{ color: '#1a3a5c' }}>
          Platform Snapshots
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Weekly telemetry from GitHub Copilot and Claude Code dashboards
        </p>
      </div>

      {/* Tip box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 text-sm text-blue-800">
        <p className="font-semibold mb-1">📊 Where to find your platform data:</p>
        <ul className="list-disc list-inside space-y-1 text-blue-700">
          <li>
            <strong>GitHub Copilot:</strong> github.com → Your Org → Insights → Copilot usage{' '}
            <span className="text-blue-500">(requires org admin)</span>
          </li>
          <li>
            <strong>Claude Code:</strong> claude.ai/analytics/claude-code{' '}
            <span className="text-blue-500">(requires team/enterprise admin)</span>
          </li>
        </ul>
        <p className="mt-2 text-blue-600">
          Log these numbers weekly — Monday to Sunday. Enter data for each platform separately.
        </p>
      </div>

      {success && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm font-medium">
          ✓ Snapshot saved!
        </div>
      )}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-lg shadow-sm p-6 mb-8 space-y-4"
      >
        <h2 className="font-semibold text-gray-800">Add Weekly Snapshot</h2>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Week Starting (Monday) <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={form.weekStarting}
              onChange={set('weekStarting')}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Platform <span className="text-red-500">*</span>
            </label>
            <select
              value={form.platform}
              onChange={set('platform')}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option>GitHub Copilot</option>
              <option>Claude Code</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Active Users <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={form.activeUsers}
              onChange={set('activeUsers')}
              required
              min="0"
              placeholder="e.g. 5"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Suggestions Shown
            </label>
            <input
              type="number"
              value={form.totalSuggestions}
              onChange={set('totalSuggestions')}
              min="0"
              placeholder="e.g. 340"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Suggestions Accepted
            </label>
            <input
              type="number"
              value={form.acceptedSuggestions}
              onChange={set('acceptedSuggestions')}
              min="0"
              placeholder="e.g. 180"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Acceptance rate preview */}
        {previewAcceptance && (
          <div className="text-xs text-blue-600 font-medium">
            → Calculated acceptance rate: <strong>{previewAcceptance}%</strong>
            {form.acceptanceRatePct && (
              <span className="ml-2 text-gray-400">
                (overriding with manual entry: {form.acceptanceRatePct}%)
              </span>
            )}
          </div>
        )}

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Acceptance Rate % <span className="text-gray-400 text-xs">(override)</span>
            </label>
            <input
              type="number"
              value={form.acceptanceRatePct}
              onChange={set('acceptanceRatePct')}
              min="0"
              max="100"
              step="0.1"
              placeholder={previewAcceptance || 'e.g. 54.2'}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              LoC Suggested
            </label>
            <input
              type="number"
              value={form.linesOfCodeSuggested}
              onChange={set('linesOfCodeSuggested')}
              min="0"
              placeholder="e.g. 1200"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              LoC Accepted
            </label>
            <input
              type="number"
              value={form.linesOfCodeAccepted}
              onChange={set('linesOfCodeAccepted')}
              min="0"
              placeholder="e.g. 620"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              PRs with AI Assistance
            </label>
            <input
              type="number"
              value={form.prsWithAiAssistance}
              onChange={set('prsWithAiAssistance')}
              min="0"
              placeholder="e.g. 4"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Total PRs Merged
            </label>
            <input
              type="number"
              value={form.totalPrsMerged}
              onChange={set('totalPrsMerged')}
              min="0"
              placeholder="e.g. 6"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex items-end">
            {previewAiPrPct && (
              <div className="text-xs text-blue-600 font-medium pb-2">
                → AI-assisted PR %: <strong>{previewAiPrPct}%</strong>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {form.platform === 'Claude Code' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Commits by AI
              </label>
              <input
                type="number"
                value={form.commitsByAi}
                onChange={set('commitsByAi')}
                min="0"
                placeholder="e.g. 12"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Agent Mode Sessions
            </label>
            <input
              type="number"
              value={form.agentModeSessions}
              onChange={set('agentModeSessions')}
              min="0"
              placeholder="e.g. 8"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Total Sessions
            </label>
            <input
              type="number"
              value={form.totalSessions}
              onChange={set('totalSessions')}
              min="0"
              placeholder="e.g. 45"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          {form.platform === 'Claude Code' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Avg Token Cost / Session (USD)
              </label>
              <input
                type="number"
                value={form.avgTokenCostUsd}
                onChange={set('avgTokenCostUsd')}
                min="0"
                step="0.01"
                placeholder="e.g. 2.40"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
          <textarea
            value={form.notes}
            onChange={set('notes')}
            rows={2}
            placeholder="Any observations about this week's usage…"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="py-2.5 px-6 rounded-lg text-white font-medium text-sm transition-opacity disabled:opacity-60"
          style={{ backgroundColor: '#1a3a5c', border: 'none' }}
        >
          {submitting ? 'Saving…' : 'Save Snapshot'}
        </button>
      </form>

      {/* Table — side-by-side by week */}
      <h2 className="font-semibold text-gray-800 mb-4">
        All Snapshots ({snapshots.length})
      </h2>

      {loading ? (
        <div className="text-gray-400 p-4">Loading…</div>
      ) : weeks.length === 0 ? (
        <div className="text-gray-400 p-4">No snapshots yet — add one above.</div>
      ) : (
        <div className="space-y-5">
          {weeks.map((week) => {
            const { copilot, claude } = byWeek[week];
            return (
              <div key={week} className="bg-white rounded-lg shadow-sm overflow-hidden">
                <div
                  className="px-5 py-3 font-semibold text-white text-sm"
                  style={{ backgroundColor: '#1a3a5c' }}
                >
                  Week of {week}
                </div>
                <div className="grid grid-cols-2 divide-x divide-gray-100">
                  {/* Copilot */}
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-medium text-blue-700 text-sm">
                        🔵 GitHub Copilot
                      </span>
                      {copilot && (
                        <button
                          onClick={() => setDeleteConfirm(copilot.id)}
                          className="text-xs text-red-400 hover:text-red-600"
                          style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                    {copilot ? (
                      <dl className="space-y-1 text-xs text-gray-600">
                        <div className="flex justify-between">
                          <dt>Active Users</dt>
                          <dd className="font-medium">{copilot.activeUsers}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt>Acceptance Rate</dt>
                          <dd className="font-medium">
                            {copilot.acceptanceRatePct?.toFixed(1) ?? '—'}%
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt>LoC Accepted</dt>
                          <dd className="font-medium">
                            {copilot.linesOfCodeAccepted?.toLocaleString() ?? '—'}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt>AI-Assisted PRs</dt>
                          <dd className="font-medium">
                            {copilot.prsWithAiAssistance ?? '—'} / {copilot.totalPrsMerged ?? '—'}
                            {copilot.aiAssistedPrPct != null
                              ? ` (${copilot.aiAssistedPrPct.toFixed(1)}%)`
                              : ''}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt>Agent Sessions</dt>
                          <dd className="font-medium">
                            {copilot.agentModeSessions ?? '—'} / {copilot.totalSessions ?? '—'}
                          </dd>
                        </div>
                        {copilot.notes && (
                          <div className="pt-2 text-gray-400 italic">{copilot.notes}</div>
                        )}
                      </dl>
                    ) : (
                      <p className="text-xs text-gray-400">No data for this week</p>
                    )}
                  </div>

                  {/* Claude Code */}
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-medium text-orange-600 text-sm">
                        🟠 Claude Code
                      </span>
                      {claude && (
                        <button
                          onClick={() => setDeleteConfirm(claude.id)}
                          className="text-xs text-red-400 hover:text-red-600"
                          style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                    {claude ? (
                      <dl className="space-y-1 text-xs text-gray-600">
                        <div className="flex justify-between">
                          <dt>Active Users</dt>
                          <dd className="font-medium">{claude.activeUsers}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt>Acceptance Rate</dt>
                          <dd className="font-medium">
                            {claude.acceptanceRatePct?.toFixed(1) ?? '—'}%
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt>LoC Accepted</dt>
                          <dd className="font-medium">
                            {claude.linesOfCodeAccepted?.toLocaleString() ?? '—'}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt>AI-Assisted PRs</dt>
                          <dd className="font-medium">
                            {claude.prsWithAiAssistance ?? '—'} / {claude.totalPrsMerged ?? '—'}
                            {claude.aiAssistedPrPct != null
                              ? ` (${claude.aiAssistedPrPct.toFixed(1)}%)`
                              : ''}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt>Commits by AI</dt>
                          <dd className="font-medium">{claude.commitsByAi ?? '—'}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt>Agent Sessions</dt>
                          <dd className="font-medium">
                            {claude.agentModeSessions ?? '—'} / {claude.totalSessions ?? '—'}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt>Avg Token Cost</dt>
                          <dd className="font-medium">
                            {claude.avgTokenCostUsd != null
                              ? `$${claude.avgTokenCostUsd.toFixed(2)}`
                              : '—'}
                          </dd>
                        </div>
                        {claude.notes && (
                          <div className="pt-2 text-gray-400 italic">{claude.notes}</div>
                        )}
                      </dl>
                    ) : (
                      <p className="text-xs text-gray-400">No data for this week</p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete confirm */}
      {deleteConfirm != null && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl p-6 max-w-sm w-full mx-4">
            <h3 className="text-lg font-bold text-gray-800 mb-2">Delete Snapshot?</h3>
            <p className="text-sm text-gray-500 mb-5">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 py-2 rounded-lg text-white text-sm font-medium"
                style={{ backgroundColor: '#dc2626', border: 'none' }}
              >
                Delete
              </button>
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-2 rounded-lg text-gray-700 text-sm border border-gray-300"
                style={{ background: 'white' }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useEffect, useState, useCallback } from 'react';
import { createTask, getDevelopers } from '../api/client';

const TEAMS = ['Automation', 'Backend', 'Frontend', 'QA', 'DevOps', 'Platform', 'Other'];
const USE_CASES = [
  'Boilerplate Automation',
  'Test Case Generation',
  'Debugging/Error Fixing',
  'Code Refactoring',
  'New Feature Development',
  'Codebase Documentation',
  'DevOps/Infrastructure',
  'Tech Debt Remediation',
  'Developer Onboarding',
  'Architecture/Design Validation',
  'Other',
];
const TOOLS = ['Claude Code', 'GitHub Copilot', 'Both', 'Other'];
const STATUSES = ['In Progress', 'Completed', 'Blocked'];

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

interface FormState {
  date: string;
  developerName: string;
  team: string;
  taskDescription: string;
  jiraTicket: string;
  useCase: string;
  toolUsed: string;
  estimatedHours: string;
  actualHours: string;
  aiGeneratedCodePct: string;
  developerSatisfaction: number;
  status: string;
  notes: string;
}

const defaultForm: FormState = {
  date: todayStr(),
  developerName: '',
  team: 'Automation',
  taskDescription: '',
  jiraTicket: '',
  useCase: 'Test Case Generation',
  toolUsed: 'Claude Code',
  estimatedHours: '',
  actualHours: '',
  aiGeneratedCodePct: '50',
  developerSatisfaction: 4,
  status: 'Completed',
  notes: '',
};

function StarRating({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  const [hover, setHover] = useState(0);

  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          className="text-2xl transition-colors focus:outline-none"
          style={{
            color: star <= (hover || value) ? '#f59e0b' : '#d1d5db',
            background: 'none',
            border: 'none',
            padding: '0 2px',
            cursor: 'pointer',
          }}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(star)}
        >
          ★
        </button>
      ))}
    </div>
  );
}

export default function LogTask() {
  const [form, setForm] = useState<FormState>(defaultForm);
  const [developers, setDevelopers] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getDevelopers().then(setDevelopers).catch(() => {});
  }, []);

  const set = useCallback(
    (field: keyof FormState) =>
      (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setForm((f) => ({ ...f, [field]: e.target.value }));
      },
    []
  );

  const productivityPreview = (() => {
    const est = parseFloat(form.estimatedHours);
    const act = parseFloat(form.actualHours);
    if (!est || !act || act <= 0 || est <= 0) return null;
    const gain = ((est - act) / est) * 100;
    const speedup = est / act;
    return { gain: Math.round(gain), speedup: Math.round(speedup * 10) / 10 };
  })();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await createTask({
        date: form.date,
        developerName: form.developerName,
        team: form.team,
        taskDescription: form.taskDescription,
        jiraTicket: form.jiraTicket || null,
        useCase: form.useCase,
        toolUsed: form.toolUsed,
        estimatedHours: parseFloat(form.estimatedHours),
        actualHours: parseFloat(form.actualHours),
        aiGeneratedCodePct: parseInt(form.aiGeneratedCodePct, 10),
        developerSatisfaction: form.developerSatisfaction,
        status: form.status,
        notes: form.notes || null,
      });
      setSuccess(true);
      setForm({ ...defaultForm, date: todayStr() });
      setTimeout(() => setSuccess(false), 4000);
      // Refresh autocomplete list
      getDevelopers().then(setDevelopers).catch(() => {});
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save task');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold" style={{ color: '#1a3a5c' }}>
          Log AI Task
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Record the time saved and AI usage for a completed task
        </p>
      </div>

      {success && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm font-medium">
          ✓ Task logged successfully!
        </div>
      )}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-lg shadow-sm p-6 space-y-5"
      >
        {/* Row 1: Date + Developer */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={form.date}
              onChange={set('date')}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Developer Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.developerName}
              onChange={set('developerName')}
              list="dev-names"
              required
              placeholder="Your name"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <datalist id="dev-names">
              {developers.map((d) => (
                <option key={d} value={d} />
              ))}
            </datalist>
          </div>
        </div>

        {/* Row 2: Team + Jira */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Team <span className="text-red-500">*</span>
            </label>
            <select
              value={form.team}
              onChange={set('team')}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {TEAMS.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Jira / Azure DevOps Ticket
            </label>
            <input
              type="text"
              value={form.jiraTicket}
              onChange={set('jiraTicket')}
              placeholder="e.g. JL-1234"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Task description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Task Description <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={form.taskDescription}
            onChange={set('taskDescription')}
            required
            placeholder="Brief description of what was done"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Row 3: Use Case + Tool */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Use Case <span className="text-red-500">*</span>
            </label>
            <select
              value={form.useCase}
              onChange={set('useCase')}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {USE_CASES.map((u) => (
                <option key={u}>{u}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tool Used <span className="text-red-500">*</span>
            </label>
            <select
              value={form.toolUsed}
              onChange={set('toolUsed')}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {TOOLS.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Row 4: Hours */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Estimated Hours (without AI) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={form.estimatedHours}
              onChange={set('estimatedHours')}
              required
              min="0.1"
              step="0.5"
              placeholder="e.g. 8"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Actual Hours (with AI) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={form.actualHours}
              onChange={set('actualHours')}
              required
              min="0.1"
              step="0.5"
              placeholder="e.g. 3"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Productivity preview */}
        {productivityPreview && (
          <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-3 flex items-center gap-3">
            <span className="text-2xl">🚀</span>
            <div>
              <p className="text-sm font-semibold text-green-800">
                {productivityPreview.gain}% faster · {productivityPreview.speedup}× speedup
              </p>
              <p className="text-xs text-green-600">
                Saved {Math.round((parseFloat(form.estimatedHours) - parseFloat(form.actualHours)) * 10) / 10}h on this task
              </p>
            </div>
          </div>
        )}

        {/* AI % + Status */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              AI-Generated Code %
            </label>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={form.aiGeneratedCodePct}
                onChange={set('aiGeneratedCodePct')}
                className="flex-1"
              />
              <span className="text-sm font-bold w-10 text-right text-gray-700">
                {form.aiGeneratedCodePct}%
              </span>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status <span className="text-red-500">*</span>
            </label>
            <select
              value={form.status}
              onChange={set('status')}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Satisfaction */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Developer Satisfaction
          </label>
          <StarRating
            value={form.developerSatisfaction}
            onChange={(v) => setForm((f) => ({ ...f, developerSatisfaction: v }))}
          />
          <p className="text-xs text-gray-400 mt-1">
            How useful was the AI on this task? (1 = not helpful, 5 = excellent)
          </p>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Notes / Learnings
          </label>
          <textarea
            value={form.notes}
            onChange={set('notes')}
            rows={3}
            placeholder="What worked well? Any blockers? Interesting patterns noticed?"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>

        {/* Submit */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 rounded-lg text-white font-medium text-sm transition-opacity disabled:opacity-60"
            style={{ backgroundColor: '#1a3a5c' }}
          >
            {submitting ? 'Saving…' : 'Log Task'}
          </button>
        </div>
      </form>
    </div>
  );
}

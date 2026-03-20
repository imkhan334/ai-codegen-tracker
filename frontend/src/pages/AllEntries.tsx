import { useEffect, useState, useCallback } from 'react';
import { getTasks, updateTask, deleteTask } from '../api/client';
import type { Task } from '../types';

const TEAMS = ['All', 'Automation', 'Backend', 'Frontend', 'QA', 'DevOps', 'Platform', 'Other'];
const TOOLS = ['All', 'Claude Code', 'GitHub Copilot', 'Both', 'Other'];
const STATUSES = ['All', 'In Progress', 'Completed', 'Blocked'];
const USE_CASES = [
  'Boilerplate Automation', 'Test Case Generation', 'Debugging/Error Fixing',
  'Code Refactoring', 'New Feature Development', 'Codebase Documentation',
  'DevOps/Infrastructure', 'Tech Debt Remediation', 'Developer Onboarding',
  'Architecture/Design Validation', 'Other',
];

function Stars({ n }: { n: number }) {
  return (
    <span className="text-amber-400 text-sm">
      {'★'.repeat(n)}{'☆'.repeat(5 - n)}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    Completed: 'bg-green-100 text-green-700',
    'In Progress': 'bg-blue-100 text-blue-700',
    Blocked: 'bg-red-100 text-red-700',
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[status] ?? 'bg-gray-100 text-gray-600'}`}>
      {status}
    </span>
  );
}

type SortKey = keyof Task;
type SortDir = 'asc' | 'desc';

interface EditModal {
  task: Task;
  fields: Partial<Task>;
}

export default function AllEntries() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [teamFilter, setTeamFilter] = useState('All');
  const [toolFilter, setToolFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  // Sort
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  // Edit/Delete
  const [editModal, setEditModal] = useState<EditModal | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchTasks = useCallback(() => {
    const params: Record<string, string> = {};
    if (teamFilter !== 'All') params.team = teamFilter;
    if (toolFilter !== 'All') params.tool = toolFilter;
    if (statusFilter !== 'All') params.status = statusFilter;
    if (fromDate) params.from = fromDate;
    if (toDate) params.to = toDate;

    setLoading(true);
    getTasks(params)
      .then(setTasks)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [teamFilter, toolFilter, statusFilter, fromDate, toDate]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  }

  const sortedTasks = [...tasks].sort((a, b) => {
    const av = a[sortKey];
    const bv = b[sortKey];
    if (av == null) return 1;
    if (bv == null) return -1;
    const cmp = av < bv ? -1 : av > bv ? 1 : 0;
    return sortDir === 'asc' ? cmp : -cmp;
  });

  async function handleDelete(id: number) {
    try {
      await deleteTask(id);
      setDeleteConfirm(null);
      fetchTasks();
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : 'Delete failed');
    }
  }

  async function handleSave() {
    if (!editModal) return;
    setSaving(true);
    try {
      await updateTask(editModal.task.id, editModal.fields);
      setEditModal(null);
      fetchTasks();
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  // Footer totals (completed tasks in current filter)
  const completedInView = sortedTasks.filter((t) => t.status === 'Completed');
  const totalHoursSaved = completedInView.reduce(
    (s, t) => s + (t.estimatedHours - t.actualHours),
    0
  );
  const avgProductivity =
    completedInView.length > 0
      ? completedInView.reduce(
          (s, t) =>
            s + ((t.estimatedHours - t.actualHours) / t.estimatedHours) * 100,
          0
        ) / completedInView.length
      : 0;

  function SortIcon({ col }: { col: SortKey }) {
    if (sortKey !== col) return <span className="text-gray-300 ml-1">↕</span>;
    return <span className="text-blue-500 ml-1">{sortDir === 'asc' ? '↑' : '↓'}</span>;
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold" style={{ color: '#1a3a5c' }}>
          All Entries
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          {tasks.length} task{tasks.length !== 1 ? 's' : ''} found
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-5 flex flex-wrap gap-3 items-end">
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Team</label>
          <select
            value={teamFilter}
            onChange={(e) => setTeamFilter(e.target.value)}
            className="border border-gray-300 rounded px-2 py-1.5 text-sm"
          >
            {TEAMS.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Tool</label>
          <select
            value={toolFilter}
            onChange={(e) => setToolFilter(e.target.value)}
            className="border border-gray-300 rounded px-2 py-1.5 text-sm"
          >
            {TOOLS.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Status</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-gray-300 rounded px-2 py-1.5 text-sm"
          >
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">From</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="border border-gray-300 rounded px-2 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">To</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="border border-gray-300 rounded px-2 py-1.5 text-sm"
          />
        </div>
        <button
          onClick={() => {
            setTeamFilter('All');
            setToolFilter('All');
            setStatusFilter('All');
            setFromDate('');
            setToDate('');
          }}
          className="px-3 py-1.5 text-sm text-gray-500 hover:text-gray-700 border border-gray-200 rounded"
          style={{ background: 'white' }}
        >
          Clear
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-400">Loading…</div>
        ) : error ? (
          <div className="p-8 text-center text-red-500">{error}</div>
        ) : tasks.length === 0 ? (
          <div className="p-8 text-center text-gray-400">
            No tasks found. <a href="/log-task" className="text-blue-600 underline">Log your first task →</a>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">
                  {[
                    { key: 'date', label: 'Date' },
                    { key: 'developerName', label: 'Developer' },
                    { key: 'team', label: 'Team' },
                    { key: 'taskDescription', label: 'Task' },
                    { key: 'jiraTicket', label: 'Jira' },
                    { key: 'useCase', label: 'Use Case' },
                    { key: 'toolUsed', label: 'Tool' },
                    { key: 'estimatedHours', label: 'Est h' },
                    { key: 'actualHours', label: 'Act h' },
                    { key: 'estimatedHours', label: 'Saved h' }, // derived
                    { key: 'estimatedHours', label: 'Gain %' }, // derived
                    { key: 'aiGeneratedCodePct', label: 'AI %' },
                    { key: 'developerSatisfaction', label: 'Sat' },
                    { key: 'status', label: 'Status' },
                  ].map(({ key, label }) => (
                    <th
                      key={`${key}-${label}`}
                      className="px-3 py-3 cursor-pointer hover:text-gray-700 whitespace-nowrap"
                      onClick={() => handleSort(key as SortKey)}
                    >
                      {label}
                      <SortIcon col={key as SortKey} />
                    </th>
                  ))}
                  <th className="px-3 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {sortedTasks.map((task) => {
                  const saved = task.estimatedHours - task.actualHours;
                  const gain =
                    task.estimatedHours > 0
                      ? Math.round(
                          ((task.estimatedHours - task.actualHours) /
                            task.estimatedHours) *
                            100
                        )
                      : 0;
                  return (
                    <tr key={task.id} className="hover:bg-gray-50">
                      <td className="px-3 py-2.5 whitespace-nowrap text-gray-600">
                        {task.date}
                      </td>
                      <td className="px-3 py-2.5 font-medium">{task.developerName}</td>
                      <td className="px-3 py-2.5 text-gray-600">{task.team}</td>
                      <td className="px-3 py-2.5 max-w-[180px]">
                        <span
                          title={task.taskDescription}
                          className="block truncate"
                        >
                          {task.taskDescription}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-gray-500 text-xs">
                        {task.jiraTicket ?? '—'}
                      </td>
                      <td className="px-3 py-2.5 text-gray-600 text-xs whitespace-nowrap">
                        {task.useCase}
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        <span
                          className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                            task.toolUsed === 'Claude Code'
                              ? 'bg-orange-100 text-orange-700'
                              : task.toolUsed === 'GitHub Copilot'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {task.toolUsed}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right">{task.estimatedHours}h</td>
                      <td className="px-3 py-2.5 text-right">{task.actualHours}h</td>
                      <td className="px-3 py-2.5 text-right font-medium text-green-700">
                        {saved > 0 ? `+${Math.round(saved * 10) / 10}h` : `${Math.round(saved * 10) / 10}h`}
                      </td>
                      <td className="px-3 py-2.5 text-right font-medium">
                        <span className={gain >= 50 ? 'text-green-600' : gain >= 0 ? 'text-orange-500' : 'text-red-500'}>
                          {gain}%
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right text-gray-600">
                        {task.aiGeneratedCodePct}%
                      </td>
                      <td className="px-3 py-2.5">
                        <Stars n={task.developerSatisfaction} />
                      </td>
                      <td className="px-3 py-2.5">
                        <StatusBadge status={task.status} />
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        <button
                          onClick={() =>
                            setEditModal({ task, fields: { ...task } })
                          }
                          className="text-xs text-blue-600 hover:underline mr-3"
                          style={{ background: 'none', border: 'none', padding: 0 }}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(task.id)}
                          className="text-xs text-red-500 hover:underline"
                          style={{ background: 'none', border: 'none', padding: 0 }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              {/* Footer totals */}
              {completedInView.length > 0 && (
                <tfoot>
                  <tr className="bg-gray-50 text-xs font-semibold text-gray-600 border-t-2 border-gray-200">
                    <td colSpan={9} className="px-3 py-2 text-right">
                      Totals ({completedInView.length} completed):
                    </td>
                    <td className="px-3 py-2 text-right text-green-700">
                      +{Math.round(totalHoursSaved * 10) / 10}h
                    </td>
                    <td className="px-3 py-2 text-right text-green-700">
                      {Math.round(avgProductivity)}%
                    </td>
                    <td colSpan={4} />
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        )}
      </div>

      {/* Delete confirm dialog */}
      {deleteConfirm != null && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl p-6 max-w-sm w-full mx-4">
            <h3 className="text-lg font-bold text-gray-800 mb-2">Delete Task?</h3>
            <p className="text-sm text-gray-500 mb-5">
              This action cannot be undone.
            </p>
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
                className="flex-1 py-2 rounded-lg text-gray-700 text-sm font-medium border border-gray-300"
                style={{ background: 'white' }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit modal */}
      {editModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 overflow-y-auto py-8">
          <div className="bg-white rounded-xl shadow-xl p-6 max-w-lg w-full mx-4">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Edit Task</h3>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Date</label>
                  <input
                    type="date"
                    value={editModal.fields.date ?? ''}
                    onChange={(e) =>
                      setEditModal((m) =>
                        m ? { ...m, fields: { ...m.fields, date: e.target.value } } : m
                      )
                    }
                    className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Developer</label>
                  <input
                    type="text"
                    value={editModal.fields.developerName ?? ''}
                    onChange={(e) =>
                      setEditModal((m) =>
                        m ? { ...m, fields: { ...m.fields, developerName: e.target.value } } : m
                      )
                    }
                    className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Task Description</label>
                <input
                  type="text"
                  value={editModal.fields.taskDescription ?? ''}
                  onChange={(e) =>
                    setEditModal((m) =>
                      m ? { ...m, fields: { ...m.fields, taskDescription: e.target.value } } : m
                    )
                  }
                  className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Team</label>
                  <select
                    value={editModal.fields.team ?? ''}
                    onChange={(e) =>
                      setEditModal((m) =>
                        m ? { ...m, fields: { ...m.fields, team: e.target.value } } : m
                      )
                    }
                    className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
                  >
                    {TEAMS.filter((t) => t !== 'All').map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Use Case</label>
                  <select
                    value={editModal.fields.useCase ?? ''}
                    onChange={(e) =>
                      setEditModal((m) =>
                        m ? { ...m, fields: { ...m.fields, useCase: e.target.value } } : m
                      )
                    }
                    className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
                  >
                    {USE_CASES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Est Hours</label>
                  <input
                    type="number"
                    step="0.5"
                    value={editModal.fields.estimatedHours ?? ''}
                    onChange={(e) =>
                      setEditModal((m) =>
                        m
                          ? { ...m, fields: { ...m.fields, estimatedHours: parseFloat(e.target.value) } }
                          : m
                      )
                    }
                    className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Act Hours</label>
                  <input
                    type="number"
                    step="0.5"
                    value={editModal.fields.actualHours ?? ''}
                    onChange={(e) =>
                      setEditModal((m) =>
                        m
                          ? { ...m, fields: { ...m.fields, actualHours: parseFloat(e.target.value) } }
                          : m
                      )
                    }
                    className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">AI %</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={editModal.fields.aiGeneratedCodePct ?? ''}
                    onChange={(e) =>
                      setEditModal((m) =>
                        m
                          ? { ...m, fields: { ...m.fields, aiGeneratedCodePct: parseInt(e.target.value) } }
                          : m
                      )
                    }
                    className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Tool</label>
                  <select
                    value={editModal.fields.toolUsed ?? ''}
                    onChange={(e) =>
                      setEditModal((m) =>
                        m ? { ...m, fields: { ...m.fields, toolUsed: e.target.value } } : m
                      )
                    }
                    className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
                  >
                    {TOOLS.filter((t) => t !== 'All').map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
                  <select
                    value={editModal.fields.status ?? ''}
                    onChange={(e) =>
                      setEditModal((m) =>
                        m ? { ...m, fields: { ...m.fields, status: e.target.value } } : m
                      )
                    }
                    className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
                  >
                    {['In Progress', 'Completed', 'Blocked'].map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Notes</label>
                <textarea
                  value={editModal.fields.notes ?? ''}
                  onChange={(e) =>
                    setEditModal((m) =>
                      m ? { ...m, fields: { ...m.fields, notes: e.target.value } } : m
                    )
                  }
                  rows={2}
                  className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm resize-none"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 py-2 rounded-lg text-white text-sm font-medium disabled:opacity-60"
                style={{ backgroundColor: '#1a3a5c', border: 'none' }}
              >
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
              <button
                onClick={() => setEditModal(null)}
                className="flex-1 py-2 rounded-lg text-gray-700 text-sm font-medium border border-gray-300"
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

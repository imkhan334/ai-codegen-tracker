import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/dashboard', label: 'Vista Dashboard', icon: '📊' },
  { to: '/log-task', label: 'Log Task', icon: '✏️' },
  { to: '/entries', label: 'All Entries', icon: '📋' },
  { to: '/snapshots', label: 'Platform Snapshots', icon: '📡' },
  { to: '/export', label: 'Export', icon: '⬇️' },
];

export default function Sidebar() {
  return (
    <aside
      className="w-64 flex-shrink-0 flex flex-col"
      style={{ backgroundColor: '#1a3a5c' }}
    >
      {/* Header */}
      <div className="px-5 py-6 border-b border-white/10">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-2xl">⚡</span>
          <span className="text-white font-bold text-lg leading-tight">Joblogic</span>
        </div>
        <p className="text-blue-200 text-xs leading-snug pl-9">
          AI Code Gen<br />Impact Tracker
        </p>
        <p className="text-blue-300/60 text-[10px] mt-2 pl-9 leading-snug">
          Vista AI Impact Metrics Framework
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3">
        <ul className="space-y-1">
          {navItems.map(({ to, label, icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-white/15 text-white'
                      : 'text-blue-200 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <span className="text-base w-5 text-center">{icon}</span>
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-white/10">
        <p className="text-blue-300/50 text-[10px]">
          Internal tool · No auth required
        </p>
      </div>
    </aside>
  );
}

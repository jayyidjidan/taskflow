import { useEffect, useRef } from 'react';

const WORKSPACE_ITEMS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'tasks', label: 'All Tasks' }
];

const STATUS_ITEMS = [
  { id: 'pending', label: 'Pending', dotClass: 'project-dot--red' },
  { id: 'in_progress', label: 'In Progress', dotClass: 'project-dot--orange' },
  { id: 'completed', label: 'Completed', dotClass: 'project-dot--green' }
];

export function Sidebar({
  activePage,
  statusFilter,
  counts,
  mobileOpen,
  onCloseMobile,
  onNavigate,
  onFilterStatus
}) {
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!mobileOpen) return undefined;

    closeButtonRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onCloseMobile();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const completionPct =
    counts.total > 0 ? Math.round((counts.completed / counts.total) * 100) : 0;

  const navContent = (
    <div className="flex h-full flex-col justify-between gap-6">
      <div>
        <div className="sidebar__logo mb-5 px-2">
          <div className="flex items-center gap-2 text-[var(--color-text-primary)]">
            <span
              className="project-dot project-dot--blue"
              aria-hidden="true"
            />
            <span>TaskFlow</span>
          </div>
          {mobileOpen && (
            <button
              ref={closeButtonRef}
              type="button"
              className="btn btn--ghost btn--icon lg:hidden"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
            >
              <span aria-hidden="true">✕</span>
            </button>
          )}
        </div>

        <nav aria-label="Main navigation">
          <div className="nav-section">
            <span>Workspace</span>
          </div>
          <ul className="m-0 list-none space-y-1 p-0">
            {WORKSPACE_ITEMS.map((item) => {
              const isCurrent =
                item.id === 'dashboard'
                  ? activePage === 'dashboard'
                  : activePage === 'tasks' && statusFilter === 'all';

              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`nav-item w-full border-0 bg-transparent text-left ${
                      isCurrent ? 'nav-item--active font-medium' : ''
                    }`}
                    aria-current={isCurrent ? 'page' : undefined}
                    onClick={() => {
                      onNavigate(item.id);
                      if (item.id === 'tasks') onFilterStatus('all');
                      onCloseMobile();
                    }}
                  >
                    <span className="flex-1">{item.label}</span>
                    {item.id === 'tasks' && (
                      <span className="count">{counts.total}</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="nav-section mt-5">
            <span>By Status</span>
          </div>
          <ul className="m-0 list-none space-y-1 p-0">
            {STATUS_ITEMS.map((item) => {
              const isCurrent =
                activePage === 'tasks' && statusFilter === item.id;
              const count = counts[item.id] ?? 0;

              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`nav-item w-full border-0 bg-transparent text-left ${
                      isCurrent ? 'nav-item--active font-medium' : ''
                    }`}
                    aria-current={isCurrent ? 'page' : undefined}
                    onClick={() => {
                      onNavigate('tasks');
                      onFilterStatus(item.id);
                      onCloseMobile();
                    }}
                  >
                    <span
                      className={`project-dot ${item.dotClass}`}
                      aria-hidden="true"
                    />
                    <span className="flex-1">{item.label}</span>
                    <span className="count">{count}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="promo">
        <div className="promo__header">
          <span className="text-xs text-[var(--color-text-primary)]">
            Task Completion
          </span>
          <span className="text-xs font-semibold text-[var(--blue-600)]">
            {completionPct}%
          </span>
        </div>
        <p className="promo__text text-xs">
          {counts.completed} of {counts.total} tasks completed
        </p>
        <div
          className="progress"
          role="progressbar"
          aria-label="Completed tasks progress"
          aria-valuenow={completionPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="progress__fill"
            style={{ width: `${completionPct}%` }}
          />
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="sidebar hidden shrink-0 lg:flex">{navContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            aria-hidden="true"
            onClick={onCloseMobile}
          />
          <aside
            className="sidebar relative z-50 h-full max-w-[82vw] overflow-y-auto shadow-xl"
            aria-label="Mobile navigation"
          >
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}

export function TopBar({
  title,
  taskCount,
  loading,
  menuButtonRef,
  mobileMenuOpen,
  onOpenMobileMenu,
  onRefresh,
  onCreateTask
}) {
  return (
    <header className="app-header flex-wrap gap-3">
      <div className="flex items-center gap-3">
        <button
          ref={menuButtonRef}
          type="button"
          className="btn btn--secondary btn--sm lg:hidden"
          onClick={onOpenMobileMenu}
          aria-expanded={mobileMenuOpen}
          aria-label="Open navigation menu"
        >
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M2.5 4h11M2.5 8h11M2.5 12h11"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
          <span>Menu</span>
        </button>

        <div className="flex items-center gap-2">
          <h1 className="text-page-title m-0 text-[var(--color-text-primary)]">
            {title}
          </h1>
          <span className="count" aria-label={`${taskCount} tasks`}>
            {taskCount}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={onRefresh}
          disabled={loading}
        >
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M13.5 8a5.5 5.5 0 1 1-1.35-3.6M13.5 2.5v2.75h-2.75"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>{loading ? 'Refreshing...' : 'Refresh'}</span>
        </button>

        <button
          type="button"
          className="btn btn--primary btn--sm"
          onClick={onCreateTask}
        >
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M8 3.25v9.5M3.25 8h9.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
          <span>New task</span>
        </button>
      </div>
    </header>
  );
}

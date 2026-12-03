import { useMemo } from 'react';
import { TaskTable } from '../components/TaskTable';
import { EmptyState, LoadingState } from '../components/StateFeedback';

const SUMMARY_ITEMS = [
  { key: 'total', filter: 'all', label: 'Total Tasks', dotClass: 'project-dot--blue' },
  { key: 'pending', filter: 'pending', label: 'Pending', dotClass: 'project-dot--red' },
  { key: 'in_progress', filter: 'in_progress', label: 'In Progress', dotClass: 'project-dot--orange' },
  { key: 'completed', filter: 'completed', label: 'Completed', dotClass: 'project-dot--green' }
];

export function DashboardPage({
  tasks,
  counts,
  loading,
  error,
  onCreateTask,
  onOpenStatusFilter,
  onViewTask,
  onEditTask,
  onDeleteTask
}) {
  const recentTasks = useMemo(() => {
    return [...tasks]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);
  }, [tasks]);

  return (
    <div className="space-y-4 py-4">
      <section className="section m-0 mx-4 sm:mx-5" aria-labelledby="overview-heading">
        <div className="section__header">
          <h2 id="overview-heading" className="text-group-title m-0 text-[var(--color-text-primary)]">
            Task Overview
          </h2>
          <span className="count">{counts.total}</span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
          {SUMMARY_ITEMS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => onOpenStatusFilter(item.filter)}
              className="flex items-center justify-between rounded-lg border border-[var(--color-border-default)] bg-[var(--color-bg-surface)] px-4 py-3 text-left transition-colors hover:bg-[var(--color-bg-subtle)]"
            >
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-[var(--color-text-secondary)]">
                  <span className={`project-dot ${item.dotClass}`} aria-hidden="true" />
                  <span>{item.label}</span>
                </div>
                <p className="m-0 mt-1.5 text-xl font-semibold text-[var(--color-text-primary)]">
                  {counts[item.key]}
                </p>
              </div>
              <span className="text-xs font-medium text-[var(--blue-600)]">
                View
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="section m-0 mx-4 sm:mx-5" aria-labelledby="recent-tasks-heading">
        <div className="section__header">
          <span className="status-icon status-icon--in-progress" aria-hidden="true" />
          <h2 id="recent-tasks-heading" className="text-group-title m-0 text-[var(--color-text-primary)]">
            Recent Tasks
          </h2>
          <span className="count">{recentTasks.length}</span>
          {tasks.length > 0 && (
            <div className="section__actions">
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => onOpenStatusFilter('all')}
              >
                View all tasks
              </button>
            </div>
          )}
        </div>

        {loading && <LoadingState message="Loading tasks..." />}

        {!loading && error && tasks.length === 0 && (
          <EmptyState
            title="Could not load tasks"
            description="Check your API connection and try refreshing the page."
          />
        )}

        {!loading && !error && recentTasks.length === 0 && (
          <EmptyState
            title="No tasks yet"
            description="Create your first task to track pending, in-progress, and completed work."
            actionLabel="Create task"
            onAction={onCreateTask}
          />
        )}

        {!loading && recentTasks.length > 0 && (
          <TaskTable
            tasks={recentTasks}
            onViewTask={onViewTask}
            onEditTask={onEditTask}
            onDeleteTask={onDeleteTask}
          />
        )}
      </section>
    </div>
  );
}

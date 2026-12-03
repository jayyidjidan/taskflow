import { useId, useMemo, useState } from 'react';
import { TaskTable } from '../components/TaskTable';
import { EmptyState, LoadingState } from '../components/StateFeedback';
import { getStatusMeta } from '../utils/taskStatus';

const FILTER_TABS = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'completed', label: 'Completed' }
];

export function TasksPage({
  tasks,
  counts,
  statusFilter,
  loading,
  error,
  onChangeFilter,
  onCreateTask,
  onViewTask,
  onEditTask,
  onDeleteTask
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const searchId = useId();

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return tasks.filter((task) => {
      const matchesStatus =
        statusFilter === 'all' || task.status === statusFilter;
      if (!matchesStatus) return false;

      if (!query) return true;
      const inTitle = task.title.toLowerCase().includes(query);
      const inDescription = (task.description || '')
        .toLowerCase()
        .includes(query);
      return inTitle || inDescription;
    });
  }, [tasks, statusFilter, searchQuery]);

  const activeTabLabel =
    FILTER_TABS.find((tab) => tab.id === statusFilter)?.label || 'All';
  const activeStatusIcon =
    statusFilter === 'all'
      ? 'status-icon--in-progress'
      : getStatusMeta(statusFilter).iconClass;

  function handleTabKeyDown(event, index) {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const delta = event.key === 'ArrowRight' ? 1 : -1;
    const nextIndex = (index + delta + FILTER_TABS.length) % FILTER_TABS.length;
    onChangeFilter(FILTER_TABS[nextIndex].id);
  }

  return (
    <div>
      <div className="app-toolbar flex-wrap gap-3">
        <div
          className="tabs max-w-full overflow-x-auto"
          role="tablist"
          aria-label="Filter tasks by status"
        >
          {FILTER_TABS.map((tab, index) => {
            const isSelected = statusFilter === tab.id;
            const count = tab.id === 'all' ? counts.total : counts[tab.id];

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                tabIndex={isSelected ? 0 : -1}
                className={`tab ${isSelected ? 'tab--active' : ''}`}
                onClick={() => onChangeFilter(tab.id)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
              >
                <span>{tab.label}</span>
                <span className="count">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="flex w-full items-center gap-2 sm:w-auto">
          <label
            htmlFor={searchId}
            className="text-xs font-medium text-[var(--color-text-secondary)]"
          >
            Search
          </label>
          <input
            id={searchId}
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Filter by title or description"
            className="w-full rounded-md border border-[var(--color-border-default)] bg-[var(--color-bg-surface)] px-3 py-1.5 text-xs text-[var(--color-text-primary)] sm:w-64"
          />
        </div>
      </div>

      <section className="section" aria-labelledby="task-list-heading">
        <div className="section__header">
          <span className={`status-icon ${activeStatusIcon}`} aria-hidden="true" />
          <h2
            id="task-list-heading"
            className="text-group-title m-0 text-[var(--color-text-primary)]"
          >
            {statusFilter === 'all' ? 'All Tasks' : `${activeTabLabel} Tasks`}
          </h2>
          <span className="count">{filteredTasks.length}</span>
        </div>

        {loading && <LoadingState message="Loading tasks..." />}

        {!loading && error && tasks.length === 0 && (
          <EmptyState
            title="Could not load tasks"
            description="Check your API connection and try refreshing the page."
          />
        )}

        {!loading && !error && tasks.length === 0 && (
          <EmptyState
            title="No tasks yet"
            description="Create a task to start organizing your work."
            actionLabel="Create task"
            onAction={onCreateTask}
          />
        )}

        {!loading && tasks.length > 0 && filteredTasks.length === 0 && (
          <EmptyState
            title="No matching tasks"
            description="No tasks match the selected status or search filter."
            actionLabel="Clear filters"
            onAction={() => {
              onChangeFilter('all');
              setSearchQuery('');
            }}
          />
        )}

        {!loading && filteredTasks.length > 0 && (
          <TaskTable
            tasks={filteredTasks}
            onViewTask={onViewTask}
            onEditTask={onEditTask}
            onDeleteTask={onDeleteTask}
          />
        )}
      </section>
    </div>
  );
}

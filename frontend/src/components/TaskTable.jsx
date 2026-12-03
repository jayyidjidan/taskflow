import { StatusBadge } from './StatusBadge';
import { formatTimestamp } from '../utils/taskStatus';

export function TaskTable({
  tasks,
  onViewTask,
  onEditTask,
  onDeleteTask
}) {
  return (
    <div className="table-card">
      <div className="hidden sm:block sm:overflow-x-auto">
        <table className="table">
          <thead>
            <tr>
              <th scope="col" className="py-2.5 text-xs">
                Task
              </th>
              <th scope="col" className="py-2.5 text-xs">
                Status
              </th>
              <th scope="col" className="py-2.5 text-xs">
                Created
              </th>
              <th scope="col" className="py-2.5 text-right text-xs">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr key={task.id}>
                <td className="py-2.5">
                  <button
                    type="button"
                    className="table__task border-0 bg-transparent p-0 text-left text-xs text-[var(--color-text-primary)] hover:text-[var(--blue-600)] hover:underline"
                    onClick={() => onViewTask(task)}
                  >
                    {task.title}
                  </button>
                  {task.description && (
                    <p className="m-0 mt-0.5 max-w-md truncate text-xs text-[var(--color-text-secondary)]">
                      {task.description}
                    </p>
                  )}
                </td>
                <td className="py-2.5 whitespace-nowrap">
                  <StatusBadge status={task.status} />
                </td>
                <td className="py-2.5 whitespace-nowrap text-xs text-[var(--color-text-secondary)]">
                  {formatTimestamp(task.createdAt)}
                </td>
                <td className="py-2.5 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() => onViewTask(task)}
                      aria-label={`View details for ${task.title}`}
                    >
                      View
                    </button>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() => onEditTask(task)}
                      aria-label={`Edit ${task.title}`}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm text-[var(--color-danger-text)]"
                      onClick={() => onDeleteTask(task)}
                      aria-label={`Delete ${task.title}`}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="m-0 list-none divide-y divide-[var(--color-border-default)] p-0 sm:hidden">
        {tasks.map((task) => (
          <li key={task.id} className="p-3.5">
            <div className="flex items-start justify-between gap-2">
              <button
                type="button"
                className="border-0 bg-transparent p-0 text-left text-sm font-semibold text-[var(--color-text-primary)]"
                onClick={() => onViewTask(task)}
              >
                {task.title}
              </button>
              <StatusBadge status={task.status} />
            </div>

            {task.description && (
              <p className="m-0 mt-1 text-xs text-[var(--color-text-secondary)]">
                {task.description}
              </p>
            )}

            <p className="m-0 mt-2 text-xs text-[var(--color-text-secondary)]">
              Created {formatTimestamp(task.createdAt)}
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn--secondary btn--sm flex-1"
                onClick={() => onViewTask(task)}
              >
                View
              </button>
              <button
                type="button"
                className="btn btn--secondary btn--sm flex-1"
                onClick={() => onEditTask(task)}
              >
                Edit
              </button>
              <button
                type="button"
                className="btn btn--secondary btn--sm flex-1 text-[var(--color-danger-text)]"
                onClick={() => onDeleteTask(task)}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

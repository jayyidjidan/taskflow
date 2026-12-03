import { useEffect, useId, useRef, useState } from 'react';
import { StatusBadge } from './StatusBadge';
import { formatTimestamp } from '../utils/taskStatus';

export function TaskDetailModal({
  taskId,
  fetchTaskDetail,
  onClose,
  onEdit,
  onDelete
}) {
  const closeButtonRef = useRef(null);
  const headingId = useId();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!taskId) return undefined;

    let cancelled = false;
    setLoading(true);
    setError('');

    fetchTaskDetail(taskId)
      .then((data) => {
        if (!cancelled) {
          setTask(data);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || 'Unable to load task details.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    const frame = requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [taskId, fetchTaskDetail, onClose]);

  if (!taskId) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        className="w-full max-w-lg rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-surface)] p-5 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[var(--color-border-default)] pb-3">
          <h2
            id={headingId}
            className="m-0 text-base font-semibold text-[var(--color-text-primary)]"
          >
            Task Details
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            className="btn btn--ghost btn--icon"
            onClick={onClose}
            aria-label="Close task details"
          >
            <span aria-hidden="true">✕</span>
          </button>
        </div>

        <div className="mt-4">
          {loading && (
            <p
              className="py-6 text-center text-sm text-[var(--color-text-secondary)]"
              role="status"
            >
              Loading task details...
            </p>
          )}

          {!loading && error && (
            <div
              className="rounded-md border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] px-3 py-3 text-xs text-[var(--color-danger-text)]"
              role="alert"
            >
              {error}
            </div>
          )}

          {!loading && !error && task && (
            <dl className="m-0 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <dt className="text-xs font-medium text-[var(--color-text-secondary)]">
                    Title
                  </dt>
                  <dd className="m-0 mt-1 text-base font-semibold text-[var(--color-text-primary)]">
                    {task.title}
                  </dd>
                </div>
                <StatusBadge status={task.status} />
              </div>

              <div>
                <dt className="text-xs font-medium text-[var(--color-text-secondary)]">
                  Description
                </dt>
                <dd className="m-0 mt-1 whitespace-pre-wrap rounded-md border border-[var(--color-border-default)] bg-[var(--color-bg-subtle)] p-3 text-sm text-[var(--color-text-primary)]">
                  {task.description ? task.description : 'No description provided.'}
                </dd>
              </div>

              <div className="grid grid-cols-1 gap-3 border-t border-[var(--color-border-default)] pt-3 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-medium text-[var(--color-text-secondary)]">
                    Task ID
                  </dt>
                  <dd className="m-0 mt-1 break-all font-mono text-xs text-[var(--color-text-primary)]">
                    {task.id}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-[var(--color-text-secondary)]">
                    Created At
                  </dt>
                  <dd className="m-0 mt-1 text-xs text-[var(--color-text-primary)]">
                    {formatTimestamp(task.createdAt)}
                  </dd>
                </div>
              </div>
            </dl>
          )}
        </div>

        <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-[var(--color-border-default)] pt-4">
          {!loading && !error && task && (
            <>
              <button
                type="button"
                className="btn btn--secondary btn--md text-[var(--color-danger-text)]"
                onClick={() => {
                  onClose();
                  onDelete(task);
                }}
              >
                Delete
              </button>
              <button
                type="button"
                className="btn btn--primary btn--md"
                onClick={() => {
                  onClose();
                  onEdit(task);
                }}
              >
                Edit task
              </button>
            </>
          )}
          <button
            type="button"
            className="btn btn--secondary btn--md"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

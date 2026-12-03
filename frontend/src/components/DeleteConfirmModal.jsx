import { useEffect, useId, useRef, useState } from 'react';

export function DeleteConfirmModal({
  task,
  submitting,
  onClose,
  onConfirm
}) {
  const cancelButtonRef = useRef(null);
  const headingId = useId();
  const [error, setError] = useState('');

  useEffect(() => {
    if (!task) return undefined;

    setError('');
    const frame = requestAnimationFrame(() => {
      cancelButtonRef.current?.focus();
    });

    function handleKeyDown(event) {
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [task, submitting, onClose]);

  if (!task) return null;

  async function handleConfirm() {
    setError('');
    try {
      await onConfirm(task.id);
      onClose();
    } catch (err) {
      setError(err.message || 'Unable to delete task.');
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      role="presentation"
      onClick={() => {
        if (!submitting) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        className="w-full max-w-md rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-surface)] p-5 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <h2
          id={headingId}
          className="m-0 text-base font-semibold text-[var(--color-text-primary)]"
        >
          Delete task
        </h2>
        <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
          Are you sure you want to delete{' '}
          <strong className="font-semibold text-[var(--color-text-primary)]">
            {task.title}
          </strong>
          ? This action removes the task immediately.
        </p>

        {error && (
          <div
            className="mt-3 rounded-md border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] px-3 py-2 text-xs text-[var(--color-danger-text)]"
            role="alert"
          >
            {error}
          </div>
        )}

        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button
            ref={cancelButtonRef}
            type="button"
            className="btn btn--secondary btn--md"
            onClick={onClose}
            disabled={submitting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn--danger btn--md"
            onClick={handleConfirm}
            disabled={submitting}
          >
            {submitting ? 'Deleting...' : 'Delete task'}
          </button>
        </div>
      </div>
    </div>
  );
}

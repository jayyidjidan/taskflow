import { useEffect, useId, useRef, useState } from 'react';
import { TASK_STATUS_OPTIONS } from '../utils/taskStatus';

const VALID_STATUS_VALUES = new Set(TASK_STATUS_OPTIONS.map((opt) => opt.value));

export function TaskFormModal({
  isOpen,
  mode,
  initialTask,
  submitting,
  onClose,
  onSubmit
}) {
  const titleInputRef = useRef(null);
  const headingId = useId();
  const titleId = useId();
  const descriptionId = useId();
  const statusId = useId();
  const titleErrorId = useId();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('pending');
  const [fieldError, setFieldError] = useState('');
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!isOpen) return undefined;

    setTitle(initialTask?.title ?? '');
    setDescription(initialTask?.description ?? '');
    setStatus(initialTask?.status ?? 'pending');
    setFieldError('');
    setSubmitError('');

    const frame = requestAnimationFrame(() => {
      titleInputRef.current?.focus();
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
  }, [isOpen, initialTask, submitting, onClose]);

  if (!isOpen) return null;

  const isEdit = mode === 'edit';

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError('');

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setFieldError('Title is required and cannot be empty.');
      titleInputRef.current?.focus();
      return;
    }

    if (!VALID_STATUS_VALUES.has(status)) {
      setSubmitError('Select a valid status.');
      return;
    }

    setFieldError('');

    try {
      await onSubmit({
        title: trimmedTitle,
        description,
        status
      });
      onClose();
    } catch (err) {
      setSubmitError(err.message || 'Unable to save task.');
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
        <div className="flex items-center justify-between gap-3 border-b border-[var(--color-border-default)] pb-3">
          <h2
            id={headingId}
            className="m-0 text-base font-semibold text-[var(--color-text-primary)]"
          >
            {isEdit ? 'Edit task' : 'Create task'}
          </h2>
          <button
            type="button"
            className="btn btn--ghost btn--icon"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close dialog"
          >
            <span aria-hidden="true">✕</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
          {submitError && (
            <div
              className="rounded-md border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] px-3 py-2 text-xs text-[var(--color-danger-text)]"
              role="alert"
            >
              {submitError}
            </div>
          )}

          <div>
            <label
              htmlFor={titleId}
              className="block text-xs font-medium text-[var(--color-text-primary)]"
            >
              Title <span className="text-[var(--color-danger-text)]">*</span>
            </label>
            <input
              ref={titleInputRef}
              id={titleId}
              type="text"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                if (fieldError) setFieldError('');
              }}
              aria-invalid={fieldError ? 'true' : 'false'}
              aria-describedby={fieldError ? titleErrorId : undefined}
              placeholder="Enter task title"
              className="mt-1.5 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] px-3 py-2 text-sm text-[var(--color-text-primary)]"
            />
            {fieldError && (
              <p
                id={titleErrorId}
                role="alert"
                className="m-0 mt-1 text-xs text-[var(--color-danger-text)]"
              >
                {fieldError}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor={descriptionId}
              className="block text-xs font-medium text-[var(--color-text-primary)]"
            >
              Description
            </label>
            <textarea
              id={descriptionId}
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Optional context or acceptance notes"
              className="mt-1.5 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] px-3 py-2 text-sm text-[var(--color-text-primary)]"
            />
          </div>

          <div>
            <label
              htmlFor={statusId}
              className="block text-xs font-medium text-[var(--color-text-primary)]"
            >
              Status
            </label>
            <select
              id={statusId}
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="mt-1.5 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] px-3 py-2 text-sm text-[var(--color-text-primary)]"
            >
              {TASK_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap justify-end gap-2 border-t border-[var(--color-border-default)] pt-4">
            <button
              type="button"
              className="btn btn--secondary btn--md"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn--primary btn--md"
              disabled={submitting}
            >
              {submitting
                ? 'Saving...'
                : isEdit
                  ? 'Save changes'
                  : 'Create task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

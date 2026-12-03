export function LoadingState({ message = 'Loading tasks...' }) {
  return (
    <div
      className="table-card flex items-center justify-center gap-3 px-4 py-10 text-sm text-[var(--color-text-secondary)]"
      role="status"
      aria-live="polite"
    >
      <span
        className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-[var(--neutral-200)] border-t-[var(--blue-600)]"
        aria-hidden="true"
      />
      <span>{message}</span>
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  if (!message) return null;

  return (
    <div
      className="mx-4 mt-4 flex flex-col gap-3 rounded-lg border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] px-4 py-3 text-sm text-[var(--color-danger-text)] sm:mx-5 sm:flex-row sm:items-center sm:justify-between"
      role="alert"
    >
      <div>
        <strong className="font-semibold">Request error: </strong>
        <span>{message}</span>
      </div>
      {onRetry && (
        <button
          type="button"
          className="btn btn--secondary btn--sm self-start sm:self-auto"
          onClick={onRetry}
        >
          Retry
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, description, actionLabel, onAction }) {
  return (
    <div className="table-card flex flex-col items-center justify-center px-4 py-10 text-center">
      <p className="text-sm font-semibold text-[var(--color-text-primary)]">
        {title}
      </p>
      <p className="mt-1 max-w-md text-xs text-[var(--color-text-secondary)]">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          className="btn btn--primary btn--sm mt-4"
          onClick={onAction}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

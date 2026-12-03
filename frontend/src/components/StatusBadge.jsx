import { getStatusMeta } from '../utils/taskStatus';

export function StatusBadge({ status }) {
  const meta = getStatusMeta(status);

  return (
    <span className={`tag ${meta.tagClass}`}>
      <span className={`status-icon ${meta.iconClass}`} aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}

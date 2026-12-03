export const TASK_STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' }
];

const STATUS_META = {
  pending: {
    label: 'Pending',
    tagClass: 'tag--pending',
    iconClass: 'status-icon--pending',
    dotClass: 'project-dot--red'
  },
  in_progress: {
    label: 'In Progress',
    tagClass: 'tag--in-progress',
    iconClass: 'status-icon--in-progress',
    dotClass: 'project-dot--orange'
  },
  completed: {
    label: 'Completed',
    tagClass: 'tag--completed',
    iconClass: 'status-icon--completed',
    dotClass: 'project-dot--green'
  }
};

export function getStatusMeta(status) {
  return STATUS_META[status] || STATUS_META.pending;
}

export function formatTimestamp(isoString) {
  if (!isoString) return 'Unavailable';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;

  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
}

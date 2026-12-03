const DEFAULT_API_BASE_URL = 'http://localhost:3000';

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL
).replace(/\/+$/, '');

async function requestJson(path, options = {}) {
  const url = `${API_BASE_URL}${path}`;
  const hasBody = options.body !== undefined;

  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers: {
        ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers || {})
      }
    });
  } catch {
    throw new Error(
      `Unable to reach TaskFlow API at ${API_BASE_URL}. Confirm the backend server is running.`
    );
  }

  if (response.status === 204) {
    return null;
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const error = new Error(
      payload?.message || `Request failed with status ${response.status}`
    );
    error.status = response.status;
    throw error;
  }

  return payload?.data ?? payload;
}

export function getTasks() {
  return requestJson('/api/tasks');
}

export function getTaskById(id) {
  return requestJson(`/api/tasks/${encodeURIComponent(id)}`);
}

export function createTask(taskData) {
  return requestJson('/api/tasks', {
    method: 'POST',
    body: JSON.stringify(taskData)
  });
}

export function updateTask(id, taskData) {
  return requestJson(`/api/tasks/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(taskData)
  });
}

export function deleteTask(id) {
  return requestJson(`/api/tasks/${encodeURIComponent(id)}`, {
    method: 'DELETE'
  });
}

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  createTask,
  deleteTask,
  getTaskById,
  getTasks,
  updateTask
} from '../services/taskApi';

export function useTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mutating, setMutating] = useState(false);
  const [error, setError] = useState('');

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getTasks();
      setTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const counts = useMemo(() => {
    const summary = {
      total: tasks.length,
      pending: 0,
      in_progress: 0,
      completed: 0
    };

    for (const task of tasks) {
      if (task.status === 'pending') summary.pending += 1;
      else if (task.status === 'in_progress') summary.in_progress += 1;
      else if (task.status === 'completed') summary.completed += 1;
    }

    return summary;
  }, [tasks]);

  const addTask = useCallback(async (payload) => {
    setMutating(true);
    try {
      const created = await createTask(payload);
      setTasks((prev) => [...prev, created]);
      return created;
    } finally {
      setMutating(false);
    }
  }, []);

  const editTask = useCallback(async (id, payload) => {
    setMutating(true);
    try {
      const updated = await updateTask(id, payload);
      setTasks((prev) =>
        prev.map((task) => (task.id === id ? updated : task))
      );
      return updated;
    } finally {
      setMutating(false);
    }
  }, []);

  const removeTask = useCallback(async (id) => {
    setMutating(true);
    try {
      await deleteTask(id);
      setTasks((prev) => prev.filter((task) => task.id !== id));
    } finally {
      setMutating(false);
    }
  }, []);

  const fetchTaskDetail = useCallback(async (id) => {
    return getTaskById(id);
  }, []);

  return {
    tasks,
    counts,
    loading,
    mutating,
    error,
    fetchTasks,
    fetchTaskDetail,
    addTask,
    editTask,
    removeTask
  };
}

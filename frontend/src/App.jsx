import { useCallback, useRef, useState } from 'react';
import { useTasks } from './hooks/useTasks';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { ErrorBanner } from './components/StateFeedback';
import { TaskFormModal } from './components/TaskFormModal';
import { TaskDetailModal } from './components/TaskDetailModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { DashboardPage } from './pages/DashboardPage';
import { TasksPage } from './pages/TasksPage';

export function App() {
  const {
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
  } = useTasks();

  const [activePage, setActivePage] = useState('dashboard');
  const [statusFilter, setStatusFilter] = useState('all');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [formState, setFormState] = useState({
    isOpen: false,
    mode: 'create',
    task: null
  });
  const [detailTaskId, setDetailTaskId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const menuButtonRef = useRef(null);

  const handleCloseMobileMenu = useCallback(() => {
    setMobileMenuOpen(false);
    requestAnimationFrame(() => {
      menuButtonRef.current?.focus();
    });
  }, []);

  function openCreateModal() {
    setFormState({ isOpen: true, mode: 'create', task: null });
  }

  function openEditModal(task) {
    setFormState({ isOpen: true, mode: 'edit', task });
  }

  const closeFormModal = useCallback(() => {
    setFormState({ isOpen: false, mode: 'create', task: null });
  }, []);

  const closeDetailModal = useCallback(() => {
    setDetailTaskId(null);
  }, []);

  const closeDeleteModal = useCallback(() => {
    setDeleteTarget(null);
  }, []);

  function handleOpenStatusFilter(nextFilter) {
    setStatusFilter(nextFilter);
    setActivePage('tasks');
  }

  async function handleFormSubmit(payload) {
    if (formState.mode === 'edit' && formState.task) {
      await editTask(formState.task.id, payload);
      return;
    }
    await addTask(payload);
  }

  const pageTitle = activePage === 'dashboard' ? 'Dashboard' : 'Tasks';

  return (
    <div className="min-h-screen bg-[var(--color-bg-app)] text-[var(--color-text-primary)]">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <div className="flex min-h-screen w-full">
        <Sidebar
          activePage={activePage}
          statusFilter={statusFilter}
          counts={counts}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={handleCloseMobileMenu}
          onNavigate={setActivePage}
          onFilterStatus={setStatusFilter}
        />

        <div className="app-main flex min-w-0 flex-1 flex-col">
          <TopBar
            title={pageTitle}
            taskCount={counts.total}
            loading={loading}
            menuButtonRef={menuButtonRef}
            mobileMenuOpen={mobileMenuOpen}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onRefresh={fetchTasks}
            onCreateTask={openCreateModal}
          />

          <main id="main-content" tabIndex={-1} className="flex-1">
            <ErrorBanner message={error} onRetry={fetchTasks} />

            {activePage === 'dashboard' ? (
              <DashboardPage
                tasks={tasks}
                counts={counts}
                loading={loading}
                error={error}
                onCreateTask={openCreateModal}
                onOpenStatusFilter={handleOpenStatusFilter}
                onViewTask={(task) => setDetailTaskId(task.id)}
                onEditTask={openEditModal}
                onDeleteTask={setDeleteTarget}
              />
            ) : (
              <TasksPage
                tasks={tasks}
                counts={counts}
                statusFilter={statusFilter}
                loading={loading}
                error={error}
                onChangeFilter={setStatusFilter}
                onCreateTask={openCreateModal}
                onViewTask={(task) => setDetailTaskId(task.id)}
                onEditTask={openEditModal}
                onDeleteTask={setDeleteTarget}
              />
            )}
          </main>
        </div>
      </div>

      <TaskFormModal
        isOpen={formState.isOpen}
        mode={formState.mode}
        initialTask={formState.task}
        submitting={mutating}
        onClose={closeFormModal}
        onSubmit={handleFormSubmit}
      />

      <TaskDetailModal
        taskId={detailTaskId}
        fetchTaskDetail={fetchTaskDetail}
        onClose={closeDetailModal}
        onEdit={openEditModal}
        onDelete={setDeleteTarget}
      />

      <DeleteConfirmModal
        task={deleteTarget}
        submitting={mutating}
        onClose={closeDeleteModal}
        onConfirm={removeTask}
      />
    </div>
  );
}

export default App;

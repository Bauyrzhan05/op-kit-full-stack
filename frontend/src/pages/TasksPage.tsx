import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Task, TaskStatus } from '../types';
import { tasksApi } from '../api/tasks';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../hooks/useSocket';
import TaskCard from '../components/TaskCard';
import CreateTaskModal from '../components/CreateTaskModal';
import styles from './TasksPage.module.css';

const COLUMNS: { status: TaskStatus; label: string; color: string }[] = [
  { status: 'TODO', label: '📋 To Do', color: '#6366f1' },
  { status: 'IN_PROGRESS', label: '🔄 In Progress', color: '#f59e0b' },
  { status: 'DONE', label: '✅ Done', color: '#10b981' },
];

const TasksPage: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [wsStatus, setWsStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting');
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const fetchTasks = useCallback(async () => {
    try {
      const data = await tasksApi.getAll();
      setTasks(data);
    } catch {
      // handled by interceptor
    } finally {
      setLoading(false);
    }
  }, []);

  useSocket({
    onTaskUpdated: (event) => {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === event.taskId ? { ...t, status: event.status, updatedAt: event.timestamp } : t
        )
      );
    },
    onTaskCreated: (task: Task) => {
      setTasks((prev) => {
        if (prev.find((t) => t.id === task.id)) return prev;
        return [task, ...prev];
      });
    },
    onTaskDeleted: (event) => {
      setTasks((prev) => prev.filter((t) => t.id !== event.taskId));
    },
  });

  useEffect(() => {
    fetchTasks();
    // simple ws status check via timeout
    const t = setTimeout(() => setWsStatus('connected'), 1000);
    return () => clearTimeout(t);
  }, [fetchTasks]);

  const handleUpdateStatus = async (id: number, status: TaskStatus) => {
    try {
      await tasksApi.update(id, { status });
    } catch (err) {
      console.error('Failed to update task', err);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await tasksApi.delete(id);
    } catch (err) {
      console.error('Failed to delete task', err);
    }
  };

  const handleCreate = async (title: string, description?: string) => {
    await tasksApi.create(title, description);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const tasksByStatus = (status: TaskStatus) => tasks.filter((t) => t.status === status);

  return (
    <div className={styles.page}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <span className={styles.headerLogo}>⚡ OpKit</span>
          <div className={`${styles.wsIndicator} ${styles[wsStatus]}`}>
            <span className={styles.wsDot} />
            <span className={styles.wsLabel}>
              {wsStatus === 'connected' ? 'Live' : wsStatus === 'connecting' ? 'Connecting' : 'Offline'}
            </span>
          </div>
        </div>
        <div className={styles.headerRight}>
          <span className={styles.userEmail}>{user?.email}</span>
          <button className={styles.logoutBtn} onClick={handleLogout}>
            Sign out
          </button>
        </div>
      </header>

      {/* Toolbar */}
      <div className={styles.toolbar}>
        <div className={styles.toolbarLeft}>
          <h1 className={styles.pageTitle}>My Tasks</h1>
          <span className={styles.taskCount}>{tasks.length} tasks</span>
        </div>
        <button className={styles.newTaskBtn} onClick={() => setShowModal(true)}>
          + New Task
        </button>
      </div>

      {/* Kanban Board */}
      {loading ? (
        <div className={styles.loading}>
          <div className={styles.spinner} />
          <span>Loading tasks...</span>
        </div>
      ) : (
        <div className={styles.board}>
          {COLUMNS.map(({ status, label, color }) => {
            const columnTasks = tasksByStatus(status);
            return (
              <div key={status} className={styles.column}>
                <div className={styles.columnHeader}>
                  <div className={styles.columnTitle}>
                    <span className={styles.columnLabel} style={{ color }}>
                      {label}
                    </span>
                  </div>
                  <span className={styles.columnCount}>{columnTasks.length}</span>
                </div>
                <div className={styles.columnBody}>
                  {columnTasks.length === 0 ? (
                    <div className={styles.emptyColumn}>No tasks here</div>
                  ) : (
                    columnTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onUpdateStatus={handleUpdateStatus}
                        onDelete={handleDelete}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <CreateTaskModal onClose={() => setShowModal(false)} onCreate={handleCreate} />
      )}
    </div>
  );
};

export default TasksPage;

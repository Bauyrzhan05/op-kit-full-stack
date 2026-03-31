import React, { useState } from 'react';
import { Task, TaskStatus } from '../types';
import styles from './TaskCard.module.css';

interface TaskCardProps {
  task: Task;
  onUpdateStatus: (id: number, status: TaskStatus) => void;
  onDelete: (id: number) => void;
}

const STATUS_TRANSITIONS: Record<TaskStatus, { next: TaskStatus | null; prev: TaskStatus | null }> = {
  TODO: { next: 'IN_PROGRESS', prev: null },
  IN_PROGRESS: { next: 'DONE', prev: 'TODO' },
  DONE: { next: null, prev: 'IN_PROGRESS' },
};

const STATUS_LABELS: Record<TaskStatus, string> = {
  TODO: 'To Do',
  IN_PROGRESS: 'In Progress',
  DONE: 'Done',
};

const TaskCard: React.FC<TaskCardProps> = ({ task, onUpdateStatus, onDelete }) => {
  const [loading, setLoading] = useState(false);
  const transitions = STATUS_TRANSITIONS[task.status];

  const handleMove = async (status: TaskStatus) => {
    setLoading(true);
    await onUpdateStatus(task.id, status);
    setLoading(false);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className={`${styles.card} ${styles[task.status.toLowerCase().replace('_', '')]}`}>
      <div className={styles.header}>
        <span className={`${styles.badge} ${styles[`badge_${task.status}`]}`}>
          {STATUS_LABELS[task.status]}
        </span>
        <button
          className={styles.deleteBtn}
          onClick={() => onDelete(task.id)}
          title="Delete task"
        >
          ✕
        </button>
      </div>

      <h3 className={styles.title}>{task.title}</h3>
      {task.description && <p className={styles.description}>{task.description}</p>}

      <div className={styles.meta}>
        <span className={styles.date}>{formatDate(task.createdAt)}</span>
      </div>

      <div className={styles.actions}>
        {transitions.prev && (
          <button
            className={styles.btnSecondary}
            onClick={() => handleMove(transitions.prev!)}
            disabled={loading}
          >
            ← {STATUS_LABELS[transitions.prev]}
          </button>
        )}
        {transitions.next && (
          <button
            className={styles.btnPrimary}
            onClick={() => handleMove(transitions.next!)}
            disabled={loading}
          >
            {STATUS_LABELS[transitions.next]} →
          </button>
        )}
      </div>
    </div>
  );
};

export default TaskCard;

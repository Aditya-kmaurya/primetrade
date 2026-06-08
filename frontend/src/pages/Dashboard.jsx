import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  X,
  CheckCircle,
  Clock,
  Play,
  ListTodo,
  AlertCircle
} from 'lucide-react';
import styles from './Dashboard.module.css';

const Dashboard = () => {
  const { user } = useAuth();
  
  // Tasks list and pagination state
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTasks, setTotalTasks] = useState(0);
  const limit = 6; // Display 6 tasks per page in a nice grid

  // Statistics state
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
  });

  // Modal form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState('create'); // 'create' or 'edit'
  const [currentTaskId, setCurrentTaskId] = useState(null);
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    status: 'pending',
  });

  // Notifications state
  const [notification, setNotification] = useState(null);

  // Helper to trigger success/error notification toasts
  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 3500);
  };

  // Fetch all tasks (unpaginated) to calculate dashboard stats
  const fetchStats = useCallback(async () => {
    try {
      // Fetch all tasks belonging to user (or all if admin)
      const res = await api.get('/tasks', { params: { limit: 10000 } });
      const allTasks = res.data.data.tasks;
      
      const statsObj = {
        total: allTasks.length,
        pending: allTasks.filter((t) => t.status === 'pending').length,
        inProgress: allTasks.filter((t) => t.status === 'in-progress').length,
        completed: allTasks.filter((t) => t.status === 'completed').length,
      };
      setStats(statsObj);
    } catch (err) {
      console.error('Error fetching task statistics:', err);
    }
  }, []);

  // Fetch paginated tasks based on search/filters
  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/tasks', {
        params: {
          search,
          status: statusFilter,
          page,
          limit,
        },
      });

      const { tasks: fetchedTasks } = res.data.data;
      const { pages, total } = res.data.pagination;
      
      setTasks(fetchedTasks);
      setTotalPages(pages || 1);
      setTotalTasks(total || 0);
    } catch (err) {
      showNotification(err.response?.data?.message || 'Error fetching tasks', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page]);

  // Debounce search effect: trigger search after user stops typing for 400ms
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      setPage(1); // Reset page on new search
      fetchTasks();
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [search]);

  // Trigger search on status or page change
  useEffect(() => {
    fetchTasks();
  }, [statusFilter, page]);

  // Initial fetch and statistics update
  useEffect(() => {
    fetchStats();
  }, [tasks.length, fetchStats]);

  // Open modal for Task Creation
  const handleOpenCreateModal = () => {
    setModalType('create');
    setCurrentTaskId(null);
    setTaskForm({
      title: '',
      description: '',
      status: 'pending',
    });
    setIsModalOpen(true);
  };

  // Open modal for Task Editing
  const handleOpenEditModal = (task) => {
    setModalType('edit');
    setCurrentTaskId(task._id);
    setTaskForm({
      title: task.title,
      description: task.description || '',
      status: task.status,
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleInputChange = (e) => {
    setTaskForm({
      ...taskForm,
      [e.target.name]: e.target.value,
    });
  };

  // Create or Update task handler
  const handleSaveTask = async (e) => {
    e.preventDefault();
    if (!taskForm.title.trim()) {
      showNotification('Task title is required.', 'error');
      return;
    }

    try {
      if (modalType === 'create') {
        await api.post('/tasks', taskForm);
        showNotification('Task created successfully!');
      } else {
        await api.put(`/tasks/${currentTaskId}`, taskForm);
        showNotification('Task updated successfully!');
      }
      setIsModalOpen(false);
      fetchTasks();
      fetchStats();
    } catch (err) {
      if (err.response?.data?.errors && Array.isArray(err.response.data.errors)) {
        const errorMsgs = err.response.data.errors.map((e) => e.message || e.msg).join(', ');
        showNotification(`Validation failed: ${errorMsgs}`, 'error');
      } else {
        showNotification(err.response?.data?.message || 'Failed to save task.', 'error');
      }
    }
  };

  // Delete task handler
  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await api.delete(`/tasks/${taskId}`);
        showNotification('Task deleted successfully.');
        fetchTasks();
        fetchStats();
      } catch (err) {
        showNotification(err.response?.data?.message || 'Failed to delete task.', 'error');
      }
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className={`${styles.container} animate-fade-in`}>
      {/* Toast Notification Banner */}
      {notification && (
        <div
          className={`${styles.notification} ${
            notification.type === 'success' ? styles.notificationSuccess : styles.notificationError
          }`}
        >
          {notification.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Dashboard Statistics Header Row */}
      <div className={styles.statsRow}>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.statIconBlue}`}>
            <ListTodo size={24} />
          </div>
          <div className={styles.statDetails}>
            <span className={styles.statValue}>{stats.total}</span>
            <span className={styles.statLabel}>Total Tasks</span>
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.statIconYellow}`}>
            <Clock size={24} />
          </div>
          <div className={styles.statDetails}>
            <span className={styles.statValue}>{stats.pending}</span>
            <span className={styles.statLabel}>Pending</span>
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.statIconBlue}`}>
            <Play size={20} />
          </div>
          <div className={styles.statDetails}>
            <span className={styles.statValue}>{stats.inProgress}</span>
            <span className={styles.statLabel}>In Progress</span>
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.statIconGreen}`}>
            <CheckCircle size={24} />
          </div>
          <div className={styles.statDetails}>
            <span className={styles.statValue}>{stats.completed}</span>
            <span className={styles.statLabel}>Completed</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Actions Section */}
      <div className={styles.controlsRow}>
        <div className={styles.searchFilterGroup}>
          <div className={styles.searchWrapper}>
            <Search className={styles.searchIcon} size={18} />
            <input
              type="text"
              placeholder="Search tasks by title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={styles.searchInput}
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className={styles.filterSelect}
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        <button onClick={handleOpenCreateModal} className={styles.createBtn}>
          <Plus size={18} />
          <span>New Task</span>
        </button>
      </div>

      {/* Main Grid View of Tasks */}
      {loading ? (
        <div className={styles.loaderContainer}>
          <div className="spinner spinner-primary" style={{ width: '2.5rem', height: '2.5rem' }}></div>
        </div>
      ) : tasks.length === 0 ? (
        <div className={styles.emptyState}>
          <ListTodo size={48} className={styles.closeBtn} style={{ opacity: 0.5 }} />
          <h3 className={styles.emptyTitle}>No tasks found</h3>
          <p className={styles.emptyDesc}>
            {search || statusFilter
              ? 'No tasks match your filters. Try adjusting your query parameters.'
              : "You don't have any tasks scheduler yet. Click 'New Task' above to add your first!"}
          </p>
        </div>
      ) : (
        <>
          <div className={styles.taskGrid}>
            {tasks.map((task) => (
              <div key={task._id} className={styles.taskCard}>
                <div>
                  <div className={styles.taskHeader}>
                    <span
                      className={`${styles.badge} ${
                        task.status === 'completed'
                          ? styles.badgeCompleted
                          : task.status === 'in-progress'
                          ? styles.badgeInProgress
                          : styles.badgePending
                      }`}
                    >
                      {task.status}
                    </span>
                  </div>
                  <h4 className={styles.taskTitle}>{task.title}</h4>
                  <p className={styles.taskDesc}>{task.description || 'No description provided.'}</p>
                </div>
                
                <div className={styles.taskFooter}>
                  <span className={styles.dateInfo}>Created: {formatDate(task.createdAt)}</span>
                  <div className={styles.actionGroup}>
                    <button
                      onClick={() => handleOpenEditModal(task)}
                      className={`${styles.iconBtn} ${styles.iconBtnEdit}`}
                      title="Edit Task"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      onClick={() => handleDeleteTask(task._id)}
                      className={`${styles.iconBtn} ${styles.iconBtnDelete}`}
                      title="Delete Task"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className={styles.paginationRow}>
              <span className={styles.pageInfo}>
                Showing page {page} of {totalPages} ({totalTasks} total tasks)
              </span>
              <div className={styles.pageButtons}>
                <button
                  onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                  disabled={page === 1}
                  className={styles.pageBtn}
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
                  disabled={page === totalPages}
                  className={styles.pageBtn}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Creation and Update Modal Dialog */}
      {isModalOpen && (
        <div className={styles.modalOverlay} onClick={handleCloseModal}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>
                {modalType === 'create' ? 'Create New Task' : 'Edit Task'}
              </h3>
              <button onClick={handleCloseModal} className={styles.closeBtn}>
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSaveTask}>
              <div className={styles.modalBody}>
                <div className={styles.modalForm}>
                  <div className={styles.modalFormGroup}>
                    <label htmlFor="modalTitle" className={styles.modalLabel}>
                      Task Title <span style={{ color: 'var(--danger)' }}>*</span>
                    </label>
                    <input
                      type="text"
                      id="modalTitle"
                      name="title"
                      value={taskForm.title}
                      onChange={handleInputChange}
                      placeholder="e.g. Finish chemistry project"
                      className={styles.modalInput}
                      maxLength={100}
                      required
                    />
                  </div>

                  <div className={styles.modalFormGroup}>
                    <label htmlFor="modalDesc" className={styles.modalLabel}>Description</label>
                    <textarea
                      id="modalDesc"
                      name="description"
                      value={taskForm.description}
                      onChange={handleInputChange}
                      placeholder="e.g. Write report and draw diagram schedules"
                      className={`${styles.modalInput} ${styles.modalTextarea}`}
                      maxLength={500}
                    />
                  </div>

                  <div className={styles.modalFormGroup}>
                    <label htmlFor="modalStatus" className={styles.modalLabel}>Status</label>
                    <select
                      id="modalStatus"
                      name="status"
                      value={taskForm.status}
                      onChange={handleInputChange}
                      className={styles.modalInput}
                    >
                      <option value="pending">Pending</option>
                      <option value="in-progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className={styles.modalFooter}>
                <button type="button" onClick={handleCloseModal} className={styles.cancelBtn}>
                  Cancel
                </button>
                <button type="submit" className={styles.saveBtn}>
                  {modalType === 'create' ? 'Create Task' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;

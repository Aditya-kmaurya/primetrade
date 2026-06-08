import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Users,
  ListTodo,
  Trash2,
  AlertCircle,
  CheckCircle,
  Search,
  Calendar,
  UserCheck
} from 'lucide-react';
import styles from './AdminDashboard.module.css';
import dashboardStyles from './Dashboard.module.css';

const AdminDashboard = () => {
  const { user: currentUser } = useAuth();
  
  // Navigation tab state
  const [activeTab, setActiveTab] = useState('tasks'); // 'tasks' or 'users'
  
  // Tasks state
  const [tasks, setTasks] = useState([]);
  const [taskLoading, setTaskLoading] = useState(true);
  const [taskSearch, setTaskSearch] = useState('');
  const [taskPage, setTaskPage] = useState(1);
  const [taskTotalPages, setTaskTotalPages] = useState(1);
  const [taskTotal, setTaskTotal] = useState(0);

  // Users state
  const [users, setUsers] = useState([]);
  const [userLoading, setUserLoading] = useState(true);

  // General state
  const [toast, setToast] = useState(null);

  // Helper to show success/error toasts
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  // Fetch all tasks (Admin-level: backend returns all users' tasks)
  const fetchAllTasks = useCallback(async () => {
    setTaskLoading(true);
    try {
      const res = await api.get('/tasks', {
        params: {
          search: taskSearch,
          page: taskPage,
          limit: 6, // 6 tasks per page
        },
      });
      setTasks(res.data.data.tasks);
      setTaskTotalPages(res.data.pagination.pages || 1);
      setTaskTotal(res.data.pagination.total || 0);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to retrieve tasks.', 'error');
    } finally {
      setTaskLoading(false);
    }
  }, [taskSearch, taskPage]);

  // Fetch all registered users
  const fetchAllUsers = useCallback(async () => {
    setUserLoading(true);
    try {
      const res = await api.get('/admin/users');
      setUsers(res.data.data.users);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to retrieve users.', 'error');
    } finally {
      setUserLoading(false);
    }
  }, []);

  // Debounced search trigger for tasks tab
  useEffect(() => {
    if (activeTab === 'tasks') {
      const delayDebounce = setTimeout(() => {
        setTaskPage(1);
        fetchAllTasks();
      }, 400);
      return () => clearTimeout(delayDebounce);
    }
  }, [taskSearch, activeTab, fetchAllTasks]);

  // Trigger tasks fetch on pagination change
  useEffect(() => {
    if (activeTab === 'tasks') {
      fetchAllTasks();
    }
  }, [taskPage, activeTab]);

  // Trigger users fetch when switching to users tab
  useEffect(() => {
    if (activeTab === 'users') {
      fetchAllUsers();
    }
  }, [activeTab, fetchAllUsers]);

  // Admin delete any task handler
  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task? (Admin Override)')) {
      try {
        await api.delete(`/tasks/${taskId}`);
        showToast('Task deleted successfully.');
        fetchAllTasks();
      } catch (err) {
        showToast(err.response?.data?.message || 'Failed to delete task.', 'error');
      }
    }
  };

  // Admin update user role handler
  const handleUpdateRole = async (userId, newRole) => {
    try {
      await api.put(`/admin/users/${userId}/role`, { role: newRole });
      showToast(`User role updated to ${newRole}.`);
      fetchAllUsers(); // Reload list
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update user role.', 'error');
    }
  };

  // Admin delete user handler (cascades task deletion on backend)
  const handleDeleteUser = async (userId, userEmail) => {
    if (userId === currentUser.id) {
      showToast('You cannot delete your own admin account.', 'error');
      return;
    }

    const confirmMsg = `WARNING: Are you sure you want to delete user ${userEmail}? This will also delete ALL tasks created by them. This action is irreversible.`;
    if (window.confirm(confirmMsg)) {
      try {
        await api.delete(`/admin/users/${userId}`);
        showToast('User and associated tasks deleted.');
        fetchAllUsers();
      } catch (err) {
        showToast(err.response?.data?.message || 'Failed to delete user.', 'error');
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
      {/* Action status notification toast */}
      {toast && (
        <div className={`${styles.toast} ${toast.type === 'success' ? '' : styles.toastError}`}>
          {toast.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Admin Dashboard header */}
      <div className={styles.header}>
        <h2 className={styles.title}>Administration Board</h2>
        <p className={styles.subtitle}>Manage global platform users and track all registered tasks</p>
      </div>

      {/* Inner Navigation Tabs */}
      <div className={styles.tabNav}>
        <button
          onClick={() => setActiveTab('tasks')}
          className={`${styles.tabBtn} ${activeTab === 'tasks' ? styles.activeTabBtn : ''}`}
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <ListTodo size={18} />
          <span>All Tasks ({activeTab === 'tasks' ? taskTotal : '...'})</span>
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`${styles.tabBtn} ${activeTab === 'users' ? styles.activeTabBtn : ''}`}
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <Users size={18} />
          <span>User Directory ({activeTab === 'users' ? users.length : '...'})</span>
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === 'tasks' ? (
        <div>
          {/* Admin Task search bar */}
          <div className={dashboardStyles.controlsRow}>
            <div className={dashboardStyles.searchWrapper} style={{ maxWidth: '500px' }}>
              <Search className={dashboardStyles.searchIcon} size={18} />
              <input
                type="text"
                placeholder="Search all tasks by title..."
                value={taskSearch}
                onChange={(e) => setTaskSearch(e.target.value)}
                className={dashboardStyles.searchInput}
              />
            </div>
          </div>

          {taskLoading ? (
            <div className={styles.loaderContainer}>
              <div className="spinner spinner-primary" style={{ width: '2.5rem', height: '2.5rem' }}></div>
            </div>
          ) : tasks.length === 0 ? (
            <div className={styles.emptyState}>
              <ListTodo size={48} style={{ opacity: 0.3 }} />
              <h3 className={styles.emptyTitle}>No tasks found</h3>
              <p className={styles.emptyDesc}>No tasks are currently registered on the platform matching your search criteria.</p>
            </div>
          ) : (
            <>
              {/* Tasks Grid */}
              <div className={styles.adminTaskGrid}>
                {tasks.map((task) => (
                  <div key={task._id} className={dashboardStyles.taskCard}>
                    <div>
                      <div className={dashboardStyles.taskHeader}>
                        <span
                          className={`${dashboardStyles.badge} ${
                            task.status === 'completed'
                              ? dashboardStyles.badgeCompleted
                              : task.status === 'in-progress'
                              ? dashboardStyles.badgeInProgress
                              : dashboardStyles.badgePending
                          }`}
                        >
                          {task.status}
                        </span>
                      </div>
                      <h4 className={dashboardStyles.taskTitle}>{task.title}</h4>
                      <p className={dashboardStyles.taskDesc}>{task.description || 'No description provided.'}</p>
                    </div>

                    <div>
                      {/* Creator badge */}
                      <div className={styles.creatorBadge}>
                        <span>Created By:</span>
                        <span className={styles.creatorName}>
                          {task.createdBy?.name || 'Deleted User'} ({task.createdBy?.role || 'N/A'})
                        </span>
                        <span style={{ fontSize: '0.7rem' }}>{task.createdBy?.email || 'N/A'}</span>
                      </div>

                      <div className={dashboardStyles.taskFooter}>
                        <span className={dashboardStyles.dateInfo}>
                          Created: {formatDate(task.createdAt)}
                        </span>
                        <button
                          onClick={() => handleDeleteTask(task._id)}
                          className={`${styles.actionBtn} ${styles.actionBtnDelete}`}
                          title="Delete Task (Admin)"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination Controls */}
              {taskTotalPages > 1 && (
                <div className={dashboardStyles.paginationRow}>
                  <span className={dashboardStyles.pageInfo}>
                    Showing page {taskPage} of {taskTotalPages} ({taskTotal} total tasks)
                  </span>
                  <div className={dashboardStyles.pageButtons}>
                    <button
                      onClick={() => setTaskPage((p) => Math.max(p - 1, 1))}
                      disabled={taskPage === 1}
                      className={dashboardStyles.pageBtn}
                    >
                      Previous
                    </button>
                    <button
                      onClick={() => setTaskPage((p) => Math.min(p + 1, taskTotalPages))}
                      disabled={taskPage === taskTotalPages}
                      className={dashboardStyles.pageBtn}
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      ) : (
        <div>
          {/* User Directory Tab */}
          {userLoading ? (
            <div className={styles.loaderContainer}>
              <div className="spinner spinner-primary" style={{ width: '2.5rem', height: '2.5rem' }}></div>
            </div>
          ) : users.length === 0 ? (
            <div className={styles.emptyState}>
              <Users size={48} style={{ opacity: 0.3 }} />
              <h3 className={styles.emptyTitle}>No registered users</h3>
              <p className={styles.emptyDesc}>No user accounts could be found.</p>
            </div>
          ) : (
            <div className={styles.tableContainer}>
              <table className={styles.userTable}>
                <thead>
                  <tr>
                    <th>User ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Access Role</th>
                    <th>Joined Date</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => {
                    const isSelf = u._id === currentUser.id;
                    return (
                      <tr key={u._id}>
                        <td className={styles.dateCell} style={{ fontSize: '0.8rem' }}>{u._id}</td>
                        <td>
                          <div className={styles.nameCell}>
                            {u.name} {isSelf && <span style={{ color: 'var(--primary)', fontStyle: 'italic', fontWeight: 'normal' }}>(You)</span>}
                          </div>
                        </td>
                        <td className={styles.emailCell}>{u.email}</td>
                        <td>
                          {isSelf ? (
                            <span className={`${styles.badge} ${styles.badgeAdmin}`}>
                              {u.role}
                            </span>
                          ) : (
                            <select
                              value={u.role}
                              onChange={(e) => handleUpdateRole(u._id, e.target.value)}
                              className={styles.roleSelect}
                            >
                              <option value="user">User</option>
                              <option value="admin">Admin</option>
                            </select>
                          )}
                        </td>
                        <td className={styles.dateCell}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Calendar size={14} />
                            <span>{formatDate(u.createdAt)}</span>
                          </div>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button
                            onClick={() => handleDeleteUser(u._id, u.email)}
                            disabled={isSelf}
                            className={`${styles.actionBtn} ${styles.actionBtnDelete} ${
                              isSelf ? styles.actionBtnDisabled : ''
                            }`}
                            style={{ marginLeft: 'auto' }}
                            title={isSelf ? 'Cannot delete self' : 'Delete User & Tasks'}
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;

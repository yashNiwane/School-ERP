import React, { useState, useEffect } from 'react';
import { Bell, Plus, CheckCheck, AlertCircle, Info, Clock } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { notificationService } from '../api/notifications';
import { useNotifications } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { classService } from '../api/classes';
import { branchService } from '../api/branches';
import './Notifications.css';

const ROLE_OPTIONS = [
  { value: 'company_admin', label: 'Admin' },
  { value: 'branch_admin', label: 'Branch Managers' },
  { value: 'teacher', label: 'Teachers' },
  { value: 'parent', label: 'Parents' },
  { value: 'student', label: 'Students' }
];

const ALLOWED_TARGETS = {
  company_admin: ['company_admin', 'branch_admin', 'teacher', 'parent', 'student'],
  branch_admin:  ['branch_admin', 'teacher', 'parent', 'student'],
  teacher:       ['student', 'branch_admin']
};

const timeAgo = (dateStr) => {
  const diff = (Date.now() - new Date(dateStr)) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return new Date(dateStr).toLocaleDateString('en-IN');
};

export const Notifications = () => {
  const { user } = useAuth();
  const { notifications, unreadCount, fetchNotifications, markRead, markAllRead } = useNotifications();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [branches, setBranches] = useState([]);
  const [classes, setClasses] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '', message: '',
    target_roles: [],
    target_branch_id: '',
    target_class_id: ''
  });

  const canSend = ALLOWED_TARGETS[user?.role];

  useEffect(() => {
    if (canSend) {
      branchService.getAll().then(setBranches).catch(() => {});
      classService.getClasses().then(setClasses).catch(() => {});
    }
  }, [user]);

  const toggleRole = (role) => {
    setFormData(prev => ({
      ...prev,
      target_roles: prev.target_roles.includes(role)
        ? prev.target_roles.filter(r => r !== role)
        : [...prev.target_roles, role]
    }));
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (formData.target_roles.length === 0) {
      alert('Please select at least one target audience.');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        title: formData.title,
        message: formData.message,
        target_roles: formData.target_roles,
        target_branch_id: formData.target_branch_id || undefined,
        target_class_id: formData.target_class_id || undefined
      };
      const result = await notificationService.create(payload);
      alert(`✅ Alert sent to ${result.recipients_count} recipient(s)`);
      setIsModalOpen(false);
      setFormData({ title: '', message: '', target_roles: [], target_branch_id: '', target_class_id: '' });
      fetchNotifications();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to send alert');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="notifications-page animate-fade-in">
      <div className="notifications-header">
        <div>
          <h1 style={{ marginBottom: 'var(--spacing-xs)' }}>Notifications & Alerts</h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>
            {unreadCount > 0 ? `${unreadCount} unread alert${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 'var(--spacing-sm)', flexWrap: 'wrap' }}>
          {unreadCount > 0 && (
            <Button variant="secondary" icon={CheckCheck} onClick={markAllRead}>
              Mark All Read
            </Button>
          )}
          {canSend && (
            <Button icon={Plus} onClick={() => setIsModalOpen(true)}>
              Send Alert
            </Button>
          )}
        </div>
      </div>

      {notifications.length === 0 ? (
        <div className="notifications-empty">
          <Bell size={40} style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-md)' }} />
          <p>No notifications yet.</p>
        </div>
      ) : (
        <div className="notifications-list">
          {notifications.map(n => (
            <div
              key={n.id}
              className={`notification-item ${!n.is_read ? 'unread' : ''}`}
              onClick={() => !n.is_read && markRead(n.id)}
            >
              <div className="notification-icon-wrap">
                {n.is_read ? (
                  <Info size={18} style={{ color: 'var(--color-text-muted)' }} />
                ) : (
                  <AlertCircle size={18} style={{ color: 'var(--color-primary)' }} />
                )}
              </div>
              <div className="notification-body">
                <div className="notification-title">{n.title}</div>
                <div className="notification-message">{n.message}</div>
                <div className="notification-meta">
                  <Clock size={11} />
                  {timeAgo(n.created_at)}
                  {n.sender_name && <> · From <strong>{n.sender_name}</strong></>}
                </div>
              </div>
              {!n.is_read && <div className="notification-dot" />}
            </div>
          ))}
        </div>
      )}

      {/* Send Alert Modal */}
      {canSend && (
        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Send New Alert">
          <form onSubmit={handleSend}>
            <Input
              label="Alert Title"
              placeholder="e.g. School closed tomorrow"
              value={formData.title}
              onChange={e => setFormData(p => ({ ...p, title: e.target.value }))}
              required
            />

            <div style={{ marginBottom: 'var(--spacing-md)' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: 'var(--spacing-xs)' }}>Message</label>
              <textarea
                value={formData.message}
                onChange={e => setFormData(p => ({ ...p, message: e.target.value }))}
                required
                rows={3}
                placeholder="Write your alert message here..."
                style={{
                  width: '100%', padding: '0.625rem 0.75rem',
                  borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)',
                  outline: 'none', backgroundColor: 'var(--color-bg-secondary)',
                  color: 'var(--color-text-primary)', fontFamily: 'inherit', fontSize: '0.875rem',
                  resize: 'vertical'
                }}
              />
            </div>

            <div style={{ marginBottom: 'var(--spacing-md)' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: 'var(--spacing-sm)' }}>
                Target Audience <span style={{ color: 'var(--color-danger)' }}>*</span>
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-xs)' }}>
                {ROLE_OPTIONS.filter(r => ALLOWED_TARGETS[user?.role]?.includes(r.value)).map(r => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => toggleRole(r.value)}
                    className={`role-pill ${formData.target_roles.includes(r.value) ? 'active' : ''}`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Scope filters */}
            {(user?.role === 'company_admin' || user?.role === 'branch_admin') && (
              <div style={{ marginBottom: 'var(--spacing-md)', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
                <label style={{ fontSize: '0.875rem', fontWeight: 500 }}>Scope to Branch (optional)</label>
                <select
                  value={formData.target_branch_id}
                  onChange={e => setFormData(p => ({ ...p, target_branch_id: e.target.value, target_class_id: '' }))}
                  style={{ padding: '0.625rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', outline: 'none', backgroundColor: 'var(--color-bg-secondary)', color: 'var(--color-text-primary)' }}
                >
                  <option value="">All Branches</option>
                  {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>
            )}

            {(user?.role === 'teacher' || formData.target_branch_id) && (
              <div style={{ marginBottom: 'var(--spacing-md)', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
                <label style={{ fontSize: '0.875rem', fontWeight: 500 }}>
                  {user?.role === 'teacher' ? 'Select Class' : 'Scope to Class (optional)'}
                </label>
                <select
                  value={formData.target_class_id}
                  onChange={e => setFormData(p => ({ ...p, target_class_id: e.target.value }))}
                  required={user?.role === 'teacher'}
                  style={{ padding: '0.625rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', outline: 'none', backgroundColor: 'var(--color-bg-secondary)', color: 'var(--color-text-primary)' }}
                >
                  <option value="">{user?.role === 'teacher' ? '-- Select Class --' : 'All Classes in Branch'}</option>
                  {classes.filter(c => !formData.target_branch_id || c.branch_id === formData.target_branch_id).map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.branch_name})</option>
                  ))}
                </select>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-sm)', marginTop: 'var(--spacing-lg)' }}>
              <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button type="submit" isLoading={submitting}>Send Alert</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

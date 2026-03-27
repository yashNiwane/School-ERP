import React, { useState, useRef, useEffect } from 'react';
import { User, Lock, Camera, Check, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { UserAvatar } from '../components/ui/UserAvatar';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { profileService } from '../api/profile';
import { useAuth } from '../context/AuthContext';
import './Settings.css';

const Toast = ({ msg, type, onClose }) => (
  <div className={`settings-toast ${type}`}>
    {type === 'success' ? <Check size={16} /> : <AlertCircle size={16} />}
    {msg}
  </div>
);

const ROLE_LABELS = {
  company_admin: 'Company Administrator',
  branch_admin: 'Branch Manager',
  teacher: 'Teacher',
  parent: 'Parent / Guardian',
  student: 'Student'
};

export const Settings = () => {
  const { user, updateUser } = useAuth();
  const fileInputRef = useRef();

  const [profile, setProfile] = useState({ name: '', email: '', role: '', avatar_url: '', created_at: '' });
  const [profileForm, setProfileForm] = useState({ name: '', email: '' });
  const [pwForm, setPwForm] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [showPw, setShowPw] = useState({ current: false, new: false, confirm: false });

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPw, setSavingPw] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    profileService.getProfile().then(data => {
      setProfile(data);
      setProfileForm({ name: data.name, email: data.email });
      setLoading(false);
    });
  }, []);

  // Avatar upload — convert to base64
  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      showToast('Image too large. Please choose a file under 1.5 MB.', 'error');
      return;
    }
    setUploadingAvatar(true);
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const base64 = ev.target.result;
        const updated = await profileService.updateAvatar(base64);
        setProfile(updated);
        // ← sync global user so Topbar/Sidebar update immediately
        updateUser({ avatar_url: updated.avatar_url });
        showToast('Profile photo updated!');
      } catch (err) {
        showToast(err?.response?.data?.message || 'Upload failed', 'error');
      } finally {
        setUploadingAvatar(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const updated = await profileService.updateProfile(profileForm);
      setProfile(updated);
      // ← sync global user so Topbar name updates immediately
      updateUser({ name: updated.name, email: updated.email });
      showToast('Profile updated successfully!');
    } catch (err) {
      showToast(err?.response?.data?.message || 'Update failed', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (pwForm.new_password !== pwForm.confirm_password) {
      showToast('New passwords do not match.', 'error');
      return;
    }
    if (pwForm.new_password.length < 6) {
      showToast('Password must be at least 6 characters.', 'error');
      return;
    }
    setSavingPw(true);
    try {
      await profileService.changePassword({
        current_password: pwForm.current_password,
        new_password: pwForm.new_password
      });
      setPwForm({ current_password: '', new_password: '', confirm_password: '' });
      showToast('Password changed successfully!');
    } catch (err) {
      showToast(err?.response?.data?.message || 'Failed to change password', 'error');
    } finally {
      setSavingPw(false);
    }
  };

  if (loading) return <div style={{ padding: 'var(--spacing-xl)', textAlign: 'center', color: 'var(--color-text-muted)' }}>Loading settings...</div>;

  return (
    <div className="settings-page animate-fade-in">
      {toast && <Toast msg={toast.msg} type={toast.type} />}

      <div style={{ marginBottom: 'var(--spacing-xl)' }}>
        <h1 style={{ marginBottom: 'var(--spacing-xs)' }}>Account Settings</h1>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>Manage your profile, security, and preferences.</p>
      </div>

      <div className="settings-grid">

        {/* ── LEFT COLUMN ── */}
        <div className="settings-col-left">

          {/* Avatar Card */}
          <div className="settings-card avatar-card">
            <div className="avatar-section">
              <div className="avatar-ring" onClick={() => fileInputRef.current?.click()}>
                <UserAvatar
                  user={profile}
                  size={88}
                  style={{ border: '3px solid var(--color-border)', cursor: 'pointer' }}
                />
                <div className="avatar-overlay">
                  {uploadingAvatar ? (
                    <div className="avatar-spinner" />
                  ) : (
                    <Camera size={20} />
                  )}
                </div>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                style={{ display: 'none' }}
                onChange={handleAvatarChange}
              />
              <div className="avatar-info">
                <div className="avatar-name">{profile.name}</div>
                <div className="avatar-role">{ROLE_LABELS[profile.role] || profile.role}</div>
                <div className="avatar-since">Member since {new Date(profile.created_at).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</div>
              </div>
            </div>
            <p className="avatar-hint">Click your photo to upload a new one (JPG / PNG / WebP, max 1.5 MB)</p>
          </div>

          {/* Account Details (read-only summary) */}
          <div className="settings-card">
            <div className="settings-card-title">Account Details</div>
            <div className="detail-row">
              <span className="detail-label">User ID</span>
              <span className="detail-value monospace">{profile.id?.slice(0, 8)}…</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Role</span>
              <span className="detail-value">{ROLE_LABELS[profile.role]}</span>
            </div>
            {profile.designation && (
              <div className="detail-row">
                <span className="detail-label">Designation</span>
                <span className="detail-value">{profile.designation}</span>
              </div>
            )}
            <div className="detail-row">
              <span className="detail-label">Email</span>
              <span className="detail-value">{profile.email}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Joined</span>
              <span className="detail-value">{new Date(profile.created_at).toLocaleDateString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* ── RIGHT COLUMN ── */}
        <div className="settings-col-right">

          {/* Edit Profile */}
          <div className="settings-card">
            <div className="settings-card-title">
              <User size={16} />
              Edit Profile
            </div>
            <form onSubmit={handleProfileSave}>
              <Input
                label="Full Name"
                value={profileForm.name}
                onChange={e => setProfileForm(p => ({ ...p, name: e.target.value }))}
                required
                placeholder="Your full name"
              />
              <Input
                label="Email Address"
                type="email"
                value={profileForm.email}
                onChange={e => setProfileForm(p => ({ ...p, email: e.target.value }))}
                required
                placeholder="you@example.com"
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 'var(--spacing-md)' }}>
                <Button type="submit" isLoading={savingProfile}>Save Changes</Button>
              </div>
            </form>
          </div>

          {/* Change Password */}
          <div className="settings-card">
            <div className="settings-card-title">
              <Lock size={16} />
              Change Password
            </div>
            <form onSubmit={handlePasswordSave}>
              {/* Current Password */}
              <div style={{ marginBottom: 'var(--spacing-md)' }}>
                <label className="pw-label">Current Password</label>
                <div className="pw-input-wrap">
                  <input
                    type={showPw.current ? 'text' : 'password'}
                    className="pw-input"
                    placeholder="Enter current password"
                    value={pwForm.current_password}
                    onChange={e => setPwForm(p => ({ ...p, current_password: e.target.value }))}
                    required
                  />
                  <button type="button" className="pw-toggle" onClick={() => setShowPw(p => ({ ...p, current: !p.current }))}>
                    {showPw.current ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div style={{ marginBottom: 'var(--spacing-md)' }}>
                <label className="pw-label">New Password</label>
                <div className="pw-input-wrap">
                  <input
                    type={showPw.new ? 'text' : 'password'}
                    className="pw-input"
                    placeholder="Minimum 6 characters"
                    value={pwForm.new_password}
                    onChange={e => setPwForm(p => ({ ...p, new_password: e.target.value }))}
                    required
                  />
                  <button type="button" className="pw-toggle" onClick={() => setShowPw(p => ({ ...p, new: !p.new }))}>
                    {showPw.new ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {/* Strength indicator */}
                {pwForm.new_password && (
                  <div className="pw-strength">
                    {[1,2,3,4].map(i => (
                      <div
                        key={i}
                        className={`pw-bar ${pwForm.new_password.length >= i * 3 ? (pwForm.new_password.length >= 10 ? 'strong' : pwForm.new_password.length >= 6 ? 'medium' : 'weak') : ''}`}
                      />
                    ))}
                    <span className="pw-strength-label">
                      {pwForm.new_password.length < 6 ? 'Too short' : pwForm.new_password.length < 10 ? 'Fair' : 'Strong'}
                    </span>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div style={{ marginBottom: 'var(--spacing-md)' }}>
                <label className="pw-label">Confirm New Password</label>
                <div className="pw-input-wrap">
                  <input
                    type={showPw.confirm ? 'text' : 'password'}
                    className={`pw-input ${pwForm.confirm_password && pwForm.confirm_password !== pwForm.new_password ? 'pw-mismatch' : ''}`}
                    placeholder="Repeat new password"
                    value={pwForm.confirm_password}
                    onChange={e => setPwForm(p => ({ ...p, confirm_password: e.target.value }))}
                    required
                  />
                  <button type="button" className="pw-toggle" onClick={() => setShowPw(p => ({ ...p, confirm: !p.confirm }))}>
                    {showPw.confirm ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {pwForm.confirm_password && pwForm.confirm_password !== pwForm.new_password && (
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-danger)' }}>Passwords do not match</span>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 'var(--spacing-md)' }}>
                <Button type="submit" isLoading={savingPw}>Update Password</Button>
              </div>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
};

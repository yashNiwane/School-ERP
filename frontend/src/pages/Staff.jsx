import React, { useState, useEffect, useMemo } from 'react';
import { Plus, User, Trash2, Shield, Building, Briefcase } from 'lucide-react';
import { UserAvatar } from '../components/ui/UserAvatar';
import { Card } from '../components/ui/Card';
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '../components/ui/Table';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { SearchBar } from '../components/ui/SearchBar';
import { Pagination, usePagination } from '../components/ui/Pagination';
import { userService } from '../api/users';
import { branchService } from '../api/branches';
import { useAuth } from '../context/AuthContext';

// ── Designation catalogue (grouped) ──────────────────────────────────────────
const DESIGNATIONS = {
  'Teaching Staff': [
    'Class Teacher',
    'Subject Teacher',
    'Senior Teacher',
    'Head of Department',
  ],
  'Specialized Staff': [
    'Yoga Teacher',
    'Sports Coach',
    'Music Teacher',
    'Dance Teacher',
    'Art Teacher',
    'Drama Teacher',
    'Computer Teacher',
  ],
  'Administrative Staff': [
    'Principal',
    'Vice Principal',
    'Academic Coordinator',
    'Accountant',
    'Librarian',
    'Receptionist',
    'Admission Counselor',
    'HR Manager',
    'Office Clerk',
  ],
  'Support Staff': [
    'Lab Assistant',
    'Peon',
    'Security Guard',
    'Driver',
    'Cleaner',
  ],
};

// Flat role→badge colour map
const DESIGNATION_COLORS = {
  'Teaching Staff':      { bg: '#dbeafe', color: '#1d4ed8' },
  'Specialized Staff':   { bg: '#ede9fe', color: '#6d28d9' },
  'Administrative Staff':{ bg: '#dcfce7', color: '#15803d' },
  'Support Staff':       { bg: '#fef9c3', color: '#a16207' },
};

const getDesignationCategory = (designation) => {
  for (const [cat, list] of Object.entries(DESIGNATIONS)) {
    if (list.includes(designation)) return cat;
  }
  return null;
};

const selectStyle = {
  padding: '0.625rem 0.75rem',
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--color-border)',
  outline: 'none',
  backgroundColor: 'var(--color-bg-secondary)',
  color: 'var(--color-text-primary)',
  width: '100%',
};

export const Staff = () => {
  const { user } = useAuth();
  const [staff, setStaff] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState('');

  const defaultRole = user?.role === 'company_admin' ? 'branch_admin' : 'teacher';
  const [formData, setFormData] = useState({
    name: '', email: '', password: '',
    role: defaultRole,
    designation: '',
    branch_id: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersData, branchesData] = await Promise.all([
        userService.getUsers(),
        user?.role === 'company_admin' ? branchService.getAll() : Promise.resolve([])
      ]);
      setStaff(usersData);
      setBranches(branchesData);
    } catch (err) {
      console.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      if (user?.role === 'company_admin' && formData.role === 'branch_admin' && !formData.branch_id) {
        throw new Error('Please select a branch for the Branch Admin');
      }
      await userService.createUser(formData);
      setIsModalOpen(false);
      setFormData({ name: '', email: '', password: '', role: defaultRole, designation: '', branch_id: '' });
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Error creating user');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to remove this staff member?')) {
      try {
        await userService.deleteUser(id);
        fetchData();
      } catch (err) {
        console.error('Failed to delete staff member');
      }
    }
  };

  const formatRole = (role) =>
    role.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return staff.filter(m =>
      m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      (m.branch_name || '').toLowerCase().includes(q) ||
      m.role.toLowerCase().includes(q) ||
      (m.designation || '').toLowerCase().includes(q)
    );
  }, [staff, search]);

  const { paged, page, setPage, totalPages, total, start, end } = usePagination(filtered, 20);

  // Designations available for the selected role in the form
  const availableDesignations = formData.role === 'branch_admin'
    ? { 'Administrative Staff': DESIGNATIONS['Administrative Staff'] }
    : DESIGNATIONS;

  return (
    <div className="staff-page animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-lg)', flexWrap: 'wrap', gap: 'var(--spacing-md)' }}>
        <div>
          <h1 style={{ marginBottom: 'var(--spacing-xs)' }}>Staff Directory</h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>
            Manage {user?.role === 'company_admin' ? 'Branch Administrators' : 'Teaching, Specialized & Administrative staff'}.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 'var(--spacing-sm)', alignItems: 'center', flexWrap: 'wrap' }}>
          <SearchBar value={search} onChange={setSearch} placeholder="Search name, designation, branch..." />
          <Button icon={Plus} onClick={() => setIsModalOpen(true)}>Add Staff</Button>
        </div>
      </div>

      <Card noPadding>
        {loading ? (
          <div style={{ padding: 'var(--spacing-xl)', textAlign: 'center' }}>Loading staff...</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 'var(--spacing-xl)', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
            No staff match your search.
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableHead>Name</TableHead>
                <TableHead>Role / Designation</TableHead>
                {user?.role === 'company_admin' && <TableHead>Branch</TableHead>}
                <TableHead>Joined</TableHead>
                <TableHead style={{ textAlign: 'right' }}>Actions</TableHead>
              </TableHeader>
              <TableBody>
                {paged.map(member => {
                  const cat = getDesignationCategory(member.designation);
                  const catStyle = cat ? DESIGNATION_COLORS[cat] : null;
                  return (
                    <TableRow key={member.id}>
                      <TableCell>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', fontWeight: 500 }}>
                          <UserAvatar user={member} size={32} />
                          <div>
                            <div>{member.name}</div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', fontWeight: 'normal' }}>{member.email}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                          {/* System role badge */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Shield size={12} style={{ color: 'var(--color-primary)' }} />
                            <span style={{ fontSize: '0.72rem', padding: '1px 7px', borderRadius: '12px', backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)', fontWeight: 600 }}>
                              {formatRole(member.role)}
                            </span>
                          </div>
                          {/* Designation badge */}
                          {member.designation && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <Briefcase size={11} style={{ color: catStyle?.color || 'var(--color-text-muted)' }} />
                              <span style={{
                                fontSize: '0.72rem', padding: '1px 7px', borderRadius: '12px', fontWeight: 500,
                                backgroundColor: catStyle?.bg || 'var(--color-bg-hover)',
                                color: catStyle?.color || 'var(--color-text-secondary)'
                              }}>
                                {member.designation}
                              </span>
                            </div>
                          )}
                        </div>
                      </TableCell>
                      {user?.role === 'company_admin' && (
                        <TableCell>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)', fontSize: '0.85rem' }}>
                            <Building size={13} style={{ color: 'var(--color-text-muted)' }} />
                            {member.branch_name || 'N/A'}
                          </div>
                        </TableCell>
                      )}
                      <TableCell style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                        {new Date(member.created_at).toLocaleDateString('en-IN')}
                      </TableCell>
                      <TableCell style={{ textAlign: 'right' }}>
                        <Button variant="ghost" size="sm" icon={Trash2} onClick={() => handleDelete(member.id)} style={{ color: 'var(--color-danger)' }}>
                          Remove
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            <Pagination page={page} totalPages={totalPages} total={total} start={start} end={end} onPage={setPage} />
          </>
        )}
      </Card>

      {/* ── Add Staff Modal ── */}
      <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setError(''); }} title="Add New Staff Member">
        <form onSubmit={handleCreateStaff}>
          {error && (
            <div style={{ color: 'var(--color-danger)', fontSize: '0.875rem', marginBottom: 'var(--spacing-md)', padding: 'var(--spacing-sm)', backgroundColor: 'rgba(239,68,68,0.1)', borderRadius: 'var(--radius-sm)' }}>
              {error}
            </div>
          )}

          <Input label="Full Name" placeholder="e.g. Priya Sharma" value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} required />
          <Input type="email" label="Email Address" placeholder="staff@school.com" value={formData.email} onChange={e => setFormData(p => ({ ...p, email: e.target.value }))} required />
          <Input type="password" label="Temporary Password" placeholder="Min. 6 characters" value={formData.password} onChange={e => setFormData(p => ({ ...p, password: e.target.value }))} required />

          {/* System Role */}
          <div style={{ marginBottom: 'var(--spacing-md)', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 500 }}>System Role</label>
            <select value={formData.role} onChange={e => setFormData(p => ({ ...p, role: e.target.value, designation: '' }))} style={selectStyle}>
              {user?.role === 'company_admin' ? (
                <option value="branch_admin">Branch Administrator</option>
              ) : (
                <option value="teacher">Staff / Teacher</option>
              )}
            </select>
            <span style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)' }}>
              Controls what this person can access in the system.
            </span>
          </div>

          {/* Designation — grouped dropdown */}
          <div style={{ marginBottom: 'var(--spacing-md)', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 500 }}>Designation <span style={{ color: 'var(--color-text-muted)', fontWeight: 400 }}>(optional)</span></label>
            <select value={formData.designation} onChange={e => setFormData(p => ({ ...p, designation: e.target.value }))} style={selectStyle}>
              <option value="">-- Select Designation --</option>
              {Object.entries(availableDesignations).map(([group, items]) => (
                <optgroup key={group} label={group}>
                  {items.map(d => <option key={d} value={d}>{d}</option>)}
                </optgroup>
              ))}
              <optgroup label="Other">
                <option value="Other">Other</option>
              </optgroup>
            </select>
          </div>

          {/* Branch selector for company admin */}
          {user?.role === 'company_admin' && formData.role === 'branch_admin' && (
            <div style={{ marginBottom: 'var(--spacing-md)', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
              <label style={{ fontSize: '0.875rem', fontWeight: 500 }}>Assign to Branch</label>
              <select value={formData.branch_id} onChange={e => setFormData(p => ({ ...p, branch_id: e.target.value }))} required style={selectStyle}>
                <option value="">-- Select a Branch --</option>
                {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-sm)', marginTop: 'var(--spacing-lg)' }}>
            <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={submitting}>Create Account</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

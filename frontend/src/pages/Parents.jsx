import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Users, Trash2, GraduationCap, Mail } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '../components/ui/Table';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { SearchBar } from '../components/ui/SearchBar';
import { Pagination, usePagination } from '../components/ui/Pagination';
import { userService } from '../api/users';
import { useAuth } from '../context/AuthContext';
import { UserAvatar } from '../components/ui/UserAvatar';

export const Parents = () => {
  const { user } = useAuth();
  const [parents, setParents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await userService.getParents();
      setParents(data);
    } catch (err) {
      console.error('Failed to load parents');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await userService.createUser({ ...formData, role: 'parent' });
      setIsModalOpen(false);
      setFormData({ name: '', email: '', password: '' });
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating parent account');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Remove this parent account? Their linked students will be unlinked.')) {
      try {
        await userService.deleteUser(id);
        fetchData();
      } catch (err) {
        console.error('Failed to delete parent');
      }
    }
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return parents.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.email.toLowerCase().includes(q) ||
      (p.children || []).some(c => c.name.toLowerCase().includes(q))
    );
  }, [parents, search]);

  const { paged, page, setPage, totalPages, total, start, end } = usePagination(filtered, 20);

  return (
    <div className="page animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-lg)', flexWrap: 'wrap', gap: 'var(--spacing-md)' }}>
        <div>
          <h1 style={{ marginBottom: 'var(--spacing-xs)' }}>Parents & Guardians</h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>
            Manage parent accounts and their linked students.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 'var(--spacing-sm)', alignItems: 'center', flexWrap: 'wrap' }}>
          <SearchBar value={search} onChange={setSearch} placeholder="Search by name, email or student..." />
          <Button icon={Plus} onClick={() => setIsModalOpen(true)}>Add Parent</Button>
        </div>
      </div>

      <Card noPadding>
        {loading ? (
          <div style={{ padding: 'var(--spacing-xl)', textAlign: 'center' }}>Loading parent records...</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 'var(--spacing-xl)', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
            {search ? 'No parents match your search.' : 'No parent accounts yet. Add one to get started.'}
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableHead>Parent / Guardian</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Linked Students</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead style={{ textAlign: 'right' }}>Actions</TableHead>
              </TableHeader>
              <TableBody>
                {paged.map(parent => (
                  <TableRow key={parent.id}>
                    <TableCell>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', fontWeight: 500 }}>
                        <UserAvatar user={parent} size={32} />
                        {parent.name}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-text-secondary)', fontSize: '0.85rem' }}>
                        <Mail size={13} style={{ color: 'var(--color-text-muted)' }} />
                        {parent.email}
                      </div>
                    </TableCell>
                    <TableCell>
                      {parent.children && parent.children.length > 0 ? (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                          {parent.children.map(child => (
                            <span
                              key={child.id}
                              style={{
                                display: 'inline-flex', alignItems: 'center', gap: '3px',
                                fontSize: '0.72rem', padding: '2px 8px', borderRadius: '12px',
                                backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)',
                                fontWeight: 500
                              }}
                            >
                              <GraduationCap size={11} />
                              {child.name}
                              {child.branch && <span style={{ opacity: 0.7 }}>· {child.branch}</span>}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>No students linked</span>
                      )}
                    </TableCell>
                    <TableCell style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                      {new Date(parent.created_at).toLocaleDateString('en-IN')}
                    </TableCell>
                    <TableCell style={{ textAlign: 'right' }}>
                      <Button variant="ghost" size="sm" icon={Trash2} onClick={() => handleDelete(parent.id)} style={{ color: 'var(--color-danger)' }}>
                        Remove
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <Pagination page={page} totalPages={totalPages} total={total} start={start} end={end} onPage={setPage} />
          </>
        )}
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setError(''); }} title="Add Parent / Guardian">
        <form onSubmit={handleCreate}>
          {error && (
            <div style={{ color: 'var(--color-danger)', fontSize: '0.875rem', marginBottom: 'var(--spacing-md)', padding: 'var(--spacing-sm)', backgroundColor: 'rgba(239,68,68,0.1)', borderRadius: 'var(--radius-sm)' }}>
              {error}
            </div>
          )}
          <Input label="Full Name" placeholder="e.g. Ramesh Sharma" value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} required />
          <Input type="email" label="Email Address" placeholder="parent@example.com" value={formData.email} onChange={e => setFormData(p => ({ ...p, email: e.target.value }))} required />
          <Input type="password" label="Temporary Password" placeholder="Min. 6 characters" value={formData.password} onChange={e => setFormData(p => ({ ...p, password: e.target.value }))} required />
          <p style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-md)' }}>
            The parent can log in and change their password from Settings. Link them to a student from the Students page.
          </p>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-sm)' }}>
            <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={submitting}>Create Account</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

import React, { useState, useEffect, useMemo } from 'react';
import { Plus, GraduationCap, Trash2, Tag, Calendar } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '../components/ui/Table';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { SearchBar } from '../components/ui/SearchBar';
import { Pagination, usePagination } from '../components/ui/Pagination';
import { studentService } from '../api/students';
import { branchService } from '../api/branches';
import { userService } from '../api/users';
import { useAuth } from '../context/AuthContext';

export const Students = () => {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [branches, setBranches] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [formData, setFormData] = useState({ name: '', branch_id: '', parent_id: '' });
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [studentsData, branchesData, usersData] = await Promise.all([
        studentService.getStudents(),
        user?.role === 'company_admin' || user?.role === 'branch_admin' ? branchService.getAll() : Promise.resolve([]),
        user?.role === 'branch_admin' ? userService.getUsers() : Promise.resolve([])
      ]);
      setStudents(studentsData);
      setBranches(branchesData);
      setUsers(usersData.filter(u => u.role === 'parent'));
    } catch (err) {
      console.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateStudent = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await studentService.createStudent(formData);
      setIsModalOpen(false);
      setFormData({ name: '', branch_id: '', parent_id: '' });
      fetchData();
    } catch (err) {
      console.error('Error creating student');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to remove this student?')) {
      try {
        await studentService.deleteStudent(id);
        fetchData();
      } catch (err) {
        console.error('Failed to delete student');
      }
    }
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return students.filter(s =>
      s.name.toLowerCase().includes(q) ||
      (s.branch_name || '').toLowerCase().includes(q)
    );
  }, [students, search]);

  const { paged, page, setPage, totalPages, total, start, end } = usePagination(filtered, 20);

  return (
    <div className="students-page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-lg)', flexWrap: 'wrap', gap: 'var(--spacing-md)' }}>
        <div>
          <h1 style={{ marginBottom: 'var(--spacing-xs)' }}>Student Records</h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>View and manage enrolled students.</p>
        </div>
        <div style={{ display: 'flex', gap: 'var(--spacing-sm)', alignItems: 'center', flexWrap: 'wrap' }}>
          <SearchBar value={search} onChange={setSearch} placeholder="Search students or branch..." />
          {(user?.role === 'company_admin' || user?.role === 'branch_admin') && (
            <Button icon={Plus} onClick={() => setIsModalOpen(true)}>Enroll Student</Button>
          )}
        </div>
      </div>

      <Card noPadding>
        {loading ? (
          <div style={{ padding: 'var(--spacing-xl)', textAlign: 'center' }}>Loading student records...</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 'var(--spacing-xl)', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
            No students match your search.
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableHead>Student Name</TableHead>
                <TableHead>Branch</TableHead>
                <TableHead>Parent Check</TableHead>
                <TableHead>Enrollment Date</TableHead>
                {(user?.role === 'company_admin' || user?.role === 'branch_admin') && <TableHead style={{ textAlign: 'right' }}>Actions</TableHead>}
              </TableHeader>
              <TableBody>
                {paged.map(student => (
                  <TableRow key={student.id}>
                    <TableCell>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', fontWeight: '500' }}>
                        <GraduationCap size={16} style={{ color: 'var(--color-text-muted)' }} />
                        {student.name}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)' }}>
                        <Tag size={14} style={{ color: 'var(--color-text-muted)' }} />
                        {student.branch_name || 'N/A'}
                      </div>
                    </TableCell>
                    <TableCell>
                      {student.parent_name ? (
                        <span style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: '12px', backgroundColor: 'var(--color-success)', color: 'white' }}>
                          Linked ({student.parent_name})
                        </span>
                      ) : (
                        <span style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: '12px', backgroundColor: 'var(--color-bg-hover)', color: 'var(--color-text-secondary)' }}>
                          No Parent
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)' }}>
                        <Calendar size={14} style={{ color: 'var(--color-text-muted)' }} />
                        {new Date(student.created_at).toLocaleDateString()}
                      </div>
                    </TableCell>
                    {(user?.role === 'company_admin' || user?.role === 'branch_admin') && (
                      <TableCell style={{ textAlign: 'right' }}>
                        <Button variant="ghost" size="sm" icon={Trash2} onClick={() => handleDelete(student.id)} style={{ color: 'var(--color-danger)' }}>
                          Remove
                        </Button>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <Pagination page={page} totalPages={totalPages} total={total} start={start} end={end} onPage={setPage} />
          </>
        )}
      </Card>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        title="Enroll New Student"
      >
        <form onSubmit={handleCreateStudent}>
          <Input 
            label="Student Full Name"
            placeholder="e.g. Michael Smith"
            value={formData.name}
            onChange={e => setFormData({ ...formData, name: e.target.value })}
            required
          />
          
          <div style={{ marginBottom: 'var(--spacing-md)', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 500 }}>Select Branch</label>
            <select 
              value={formData.branch_id}
              onChange={e => setFormData({ ...formData, branch_id: e.target.value })}
              required
              style={{ padding: '0.625rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', outline: 'none', backgroundColor: 'var(--color-bg-secondary)', color: 'var(--color-text-primary)' }}
            >
              <option value="">-- Choose Branch --</option>
              {branches.map(b => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>

          {user?.role === 'branch_admin' && (
            <div style={{ marginBottom: 'var(--spacing-md)', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
              <label style={{ fontSize: '0.875rem', fontWeight: 500 }}>Link to Parent (Optional)</label>
              <select 
                value={formData.parent_id}
                onChange={e => setFormData({ ...formData, parent_id: e.target.value })}
                style={{ padding: '0.625rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', outline: 'none', backgroundColor: 'var(--color-bg-secondary)', color: 'var(--color-text-primary)' }}
              >
                <option value="">-- No Parent Linked --</option>
                {users.map(p => (
                  <option key={p.id} value={p.id}>{p.name} ({p.email})</option>
                ))}
              </select>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-sm)', marginTop: 'var(--spacing-lg)' }}>
            <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={submitting}>
              Enroll Student
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

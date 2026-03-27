import React, { useState, useEffect } from 'react';
import { Plus, BookOpen, Trash2, Tag, UserPlus } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '../components/ui/Table';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { classService } from '../api/classes';
import { branchService } from '../api/branches';
import { userService } from '../api/users';
import { studentService } from '../api/students';
import { useAuth } from '../context/AuthContext';

export const Classes = () => {
  const { user } = useAuth();
  const [classesList, setClassesList] = useState([]);
  const [branches, setBranches] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isClassModalOpen, setIsClassModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [activeClassId, setActiveClassId] = useState('');
  const [assignType, setAssignType] = useState('teacher'); // 'teacher' | 'student'
  
  const [formData, setFormData] = useState({ name: '', branch_id: '' });
  const [assignData, setAssignData] = useState({ target_id: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [classesData, branchesData, usersData, studentsData] = await Promise.all([
        classService.getClasses(),
        user?.role === 'company_admin' || user?.role === 'branch_admin' ? branchService.getAll() : Promise.resolve([]),
        user?.role === 'company_admin' || user?.role === 'branch_admin' ? userService.getUsers() : Promise.resolve([]),
        user?.role === 'company_admin' || user?.role === 'branch_admin' || user?.role === 'teacher' ? studentService.getStudents() : Promise.resolve([])
      ]);
      setClassesList(classesData);
      setBranches(branchesData);
      setTeachers(usersData.filter(u => u.role === 'teacher'));
      setStudents(studentsData);
    } catch (err) {
      console.error('Failed to load classes data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateClass = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await classService.createClass(formData);
      setIsClassModalOpen(false);
      setFormData({ name: '', branch_id: '' });
      fetchData();
    } catch (err) {
      console.error('Error creating class');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (assignType === 'teacher') {
        await classService.assignTeacher({ class_id: activeClassId, teacher_id: assignData.target_id });
      } else {
        await classService.assignStudent({ class_id: activeClassId, student_id: assignData.target_id });
      }
      setIsAssignModalOpen(false);
      setAssignData({ target_id: '' });
    } catch (err) {
      console.error('Error mapping to class');
    } finally {
      setSubmitting(false);
    }
  };

  const openAssignModal = (classId, type) => {
    setActiveClassId(classId);
    setAssignType(type);
    setIsAssignModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this class structure entirely?')) {
      try {
        await classService.deleteClass(id);
        fetchData();
      } catch (err) {
        console.error('Failed to delete class');
      }
    }
  };

  return (
    <div className="classes-page animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-lg)' }}>
        <div>
          <h1 style={{ marginBottom: 'var(--spacing-xs)' }}>Classes & Subjects</h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>Organize curriculum and assign staff to subjects.</p>
        </div>
        {(user?.role === 'company_admin' || user?.role === 'branch_admin') && (
          <Button icon={Plus} onClick={() => setIsClassModalOpen(true)}>
            Create Class
          </Button>
        )}
      </div>

      <Card noPadding>
        {loading ? (
          <div style={{ padding: 'var(--spacing-xl)', textAlign: 'center' }}>Loading classes...</div>
        ) : classesList.length === 0 ? (
          <div style={{ padding: 'var(--spacing-xl)', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
            No classes defined yet.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableHead>Class / Subject Name</TableHead>
              <TableHead>Branch Location</TableHead>
              <TableHead style={{ textAlign: 'right' }}>Actions</TableHead>
            </TableHeader>
            <TableBody>
              {classesList.map(cls => (
                <TableRow key={cls.id}>
                  <TableCell>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', fontWeight: '500' }}>
                      <BookOpen size={16} style={{ color: 'var(--color-text-muted)' }} />
                      {cls.name}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)' }}>
                      <Tag size={14} style={{ color: 'var(--color-text-muted)' }} />
                      {cls.branch_name || 'N/A'}
                    </div>
                  </TableCell>
                  <TableCell style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-xs)' }}>
                      {(user?.role === 'company_admin' || user?.role === 'branch_admin') && (
                        <Button variant="ghost" size="sm" icon={UserPlus} onClick={() => openAssignModal(cls.id, 'teacher')}>
                          Map Staff
                        </Button>
                      )}
                      {(user?.role === 'company_admin' || user?.role === 'branch_admin' || user?.role === 'teacher') && (
                        <Button variant="ghost" size="sm" onClick={() => openAssignModal(cls.id, 'student')}>
                          Map Enrollments
                        </Button>
                      )}
                      {(user?.role === 'company_admin' || user?.role === 'branch_admin') && (
                        <Button variant="ghost" size="sm" icon={Trash2} onClick={() => handleDelete(cls.id)} style={{ color: 'var(--color-danger)' }}>
                          Remove
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      <Modal 
        isOpen={isClassModalOpen} 
        onClose={() => setIsClassModalOpen(false)}
        title="Create New Class or Subject"
      >
        <form onSubmit={handleCreateClass}>
          <Input 
            label="Class/Subject Name"
            placeholder="e.g. Advanced Mathematics"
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

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-sm)', marginTop: 'var(--spacing-lg)' }}>
            <Button variant="secondary" type="button" onClick={() => setIsClassModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={submitting}>
              Create Class
            </Button>
          </div>
        </form>
      </Modal>

      <Modal 
        isOpen={isAssignModalOpen} 
        onClose={() => setIsAssignModalOpen(false)}
        title={assignType === 'teacher' ? 'Assign Teacher to Class' : 'Map Student to Class'}
      >
        <form onSubmit={handleAssign}>
          <div style={{ marginBottom: 'var(--spacing-md)', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 500 }}>Select {assignType === 'teacher' ? 'Staff Member' : 'Enrolled Student'}</label>
            <select 
              value={assignData.target_id}
              onChange={e => setAssignData({ ...assignData, target_id: e.target.value })}
              required
              style={{ padding: '0.625rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', outline: 'none', backgroundColor: 'var(--color-bg-secondary)', color: 'var(--color-text-primary)' }}
            >
              <option value="">-- Choose {assignType === 'teacher' ? 'Teacher' : 'Student'} --</option>
              {assignType === 'teacher' ? (
                teachers.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.name}{t.designation ? ` · ${t.designation}` : ` (${t.email})`}
                  </option>
                ))
              ) : (
                students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.branch_name})</option>)
              )}
            </select>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-sm)', marginTop: 'var(--spacing-lg)' }}>
            <Button variant="secondary" type="button" onClick={() => setIsAssignModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={submitting}>
              Link Identity
            </Button>
          </div>
        </form>
      </Modal>

    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { Award, Plus, FileText, User } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '../components/ui/Table';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { academicService } from '../api/academics';
import { classService } from '../api/classes';
import { studentService } from '../api/students';
import { useAuth } from '../context/AuthContext';

export const Academics = () => {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [classesList, setClassesList] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    student_id: '',
    class_id: '',
    term: '',
    subject_name: '',
    grade_score: '',
    remarks: ''
  });

  const canEdit = user?.role === 'company_admin' || user?.role === 'branch_admin' || user?.role === 'teacher';

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [recordsData, classesData, studentData] = await Promise.all([
        academicService.getRecords(),
        canEdit ? classService.getClasses() : Promise.resolve([]),
        canEdit ? studentService.getStudents() : Promise.resolve([])
      ]);
      setRecords(recordsData);
      setClassesList(classesData);
      setStudents(studentData);
    } catch (err) {
      console.error('Failed to load academic data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await academicService.addRecord(formData);
      setIsModalOpen(false);
      setFormData({
        student_id: '', class_id: '', term: '', subject_name: '', grade_score: '', remarks: ''
      });
      fetchData();
    } catch (err) {
      console.error('Failed to add academic record');
      alert('Error saving record');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="academics-page animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-lg)' }}>
        <div>
          <h1 style={{ marginBottom: 'var(--spacing-xs)' }}>Academic Progress</h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>Track grades, performance, and report cards.</p>
        </div>
        {canEdit && (
          <Button icon={Plus} onClick={() => setIsModalOpen(true)}>
            Add Grade Record
          </Button>
        )}
      </div>

      <Card noPadding>
        {loading ? (
          <div style={{ padding: 'var(--spacing-xl)', textAlign: 'center', color: 'var(--color-text-muted)' }}>Loading academic history...</div>
        ) : records.length === 0 ? (
          <div style={{ padding: 'var(--spacing-xl)', textAlign: 'center', color: 'var(--color-text-muted)' }}>
            No academic records published yet.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableHead>Student</TableHead>
              <TableHead>Term & Subject</TableHead>
              <TableHead>Grade / Score</TableHead>
              <TableHead>Remarks</TableHead>
              <TableHead>Location</TableHead>
            </TableHeader>
            <TableBody>
              {records.map(record => (
                <TableRow key={record.id}>
                  <TableCell>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', fontWeight: '500' }}>
                      <User size={16} style={{ color: 'var(--color-text-muted)' }} />
                      {record.student_name}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div style={{ fontWeight: 500, color: 'var(--color-text-primary)' }}>{record.subject_name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{record.term} • {record.class_name}</div>
                  </TableCell>
                  <TableCell>
                    <span style={{ 
                      fontSize: '1rem', 
                      fontWeight: 700, 
                      color: record.grade_score >= 80 ? 'var(--color-success)' : record.grade_score >= 50 ? 'var(--color-primary)' : 'var(--color-danger)'
                    }}>
                      {record.grade_score}%
                    </span>
                  </TableCell>
                  <TableCell style={{ color: 'var(--color-text-secondary)', fontStyle: record.remarks ? 'normal' : 'italic' }}>
                    {record.remarks || 'No remarks provided.'}
                  </TableCell>
                  <TableCell style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                    {record.branch_name}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      {canEdit && (
        <Modal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)}
          title="Log Grade Record"
        >
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 'var(--spacing-md)', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
              <label style={{ fontSize: '0.875rem', fontWeight: 500 }}>Select Class</label>
              <select 
                value={formData.class_id}
                onChange={e => setFormData({ ...formData, class_id: e.target.value, student_id: '' })}
                required
                style={{ padding: '0.625rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', outline: 'none', backgroundColor: 'var(--color-bg-secondary)', color: 'var(--color-text-primary)' }}
              >
                <option value="">-- Choose Class --</option>
                {classesList.map(c => <option key={c.id} value={c.id}>{c.name} ({c.branch_name})</option>)}
              </select>
            </div>

            <div style={{ marginBottom: 'var(--spacing-md)', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
              <label style={{ fontSize: '0.875rem', fontWeight: 500 }}>Select Student</label>
              <select 
                value={formData.student_id}
                onChange={e => setFormData({ ...formData, student_id: e.target.value })}
                required
                disabled={!formData.class_id}
                style={{ padding: '0.625rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', outline: 'none', backgroundColor: 'var(--color-bg-secondary)', color: 'var(--color-text-primary)' }}
              >
                <option value="">-- Select Student --</option>
                {/* Simplified filtering: In reality we'd only show students enrolled in the class */}
                {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.branch_name})</option>)}
              </select>
            </div>

            <Input 
              label="Term / Semester"
              placeholder="e.g. Fall Term 2026"
              value={formData.term}
              onChange={e => setFormData({ ...formData, term: e.target.value })}
              required
            />
            
            <Input 
              label="Subject Name"
              placeholder="e.g. Advanced Physics"
              value={formData.subject_name}
              onChange={e => setFormData({ ...formData, subject_name: e.target.value })}
              required
            />

            <Input 
              label="Grade / Score (%)"
              type="number"
              step="0.01"
              min="0"
              max="100"
              placeholder="85.50"
              value={formData.grade_score}
              onChange={e => setFormData({ ...formData, grade_score: e.target.value })}
              required
            />

            <Input 
              label="Teacher Remarks (Optional)"
              placeholder="Excellent progress this term..."
              value={formData.remarks}
              onChange={e => setFormData({ ...formData, remarks: e.target.value })}
            />

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-sm)', marginTop: 'var(--spacing-lg)' }}>
              <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" isLoading={submitting}>
                Publish Grade
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

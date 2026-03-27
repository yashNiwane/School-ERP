import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Save, Users, BookOpen } from 'lucide-react';
import { Card, CardHeader, CardContent } from '../components/ui/Card';
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '../components/ui/Table';
import { Button } from '../components/ui/Button';
import { classService } from '../api/classes';
import { attendanceService } from '../api/attendance';
import { useAuth } from '../context/AuthContext';

export const Attendance = () => {
  const { user } = useAuth();
  const [classesList, setClassesList] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  
  const [students, setStudents] = useState([]);
  const [attendanceData, setAttendanceData] = useState({}); // mapped by student_id
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchClasses();
  }, []);

  useEffect(() => {
    if (selectedClass && selectedDate) {
      fetchAttendance();
    }
  }, [selectedClass, selectedDate]);

  const fetchClasses = async () => {
    try {
      const data = await classService.getClasses();
      setClassesList(data);
    } catch (err) {
      console.error('Failed to load classes');
    } finally {
      setLoading(false);
    }
  };

  const fetchAttendance = async () => {
    setLoading(true);
    try {
      const data = await attendanceService.getClassAttendance(selectedClass, selectedDate);
      setStudents(data);
      
      // Initialize state form memory
      const initialData = {};
      data.forEach(student => {
        initialData[student.student_id] = student.attendance_status || '';
      });
      setAttendanceData(initialData);
    } catch (err) {
      console.error('Failed to fetch attendance records');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = (studentId, status) => {
    setAttendanceData(prev => ({ ...prev, [studentId]: status }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const records = Object.entries(attendanceData).map(([student_id, status]) => ({
        student_id,
        status
      })).filter(r => r.status); // only send records with a selected status

      if (records.length === 0) {
        alert('Please mark attendance for at least one student before saving.');
        setSaving(false);
        return;
      }

      await attendanceService.logAttendance({
        class_id: selectedClass,
        date: selectedDate,
        records
      });
      
      alert('Attendance saved successfully!');
      fetchAttendance(); // refresh fresh data
    } catch (err) {
      console.error('Save failed');
      alert('Failed to save attendance logs');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="attendance-page animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--spacing-lg)' }}>
        <div>
          <h1 style={{ marginBottom: 'var(--spacing-xs)' }}>Daily Attendance Tracker</h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>Select a class and date to record present or absent students.</p>
        </div>
      </div>

      <Card style={{ marginBottom: 'var(--spacing-xl)' }}>
        <CardContent style={{ padding: 'var(--spacing-lg)', display: 'flex', gap: 'var(--spacing-lg)', flexWrap: 'wrap' }}>
          
          <div style={{ flex: 1, minWidth: '200px', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)' }}>
              <BookOpen size={16} style={{ color: 'var(--color-text-muted)' }} /> Class / Subject
            </label>
            <select 
              value={selectedClass}
              onChange={e => setSelectedClass(e.target.value)}
              style={{ width: '100%', padding: '0.625rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', outline: 'none', backgroundColor: 'var(--color-bg-secondary)', color: 'var(--color-text-primary)' }}
            >
              <option value="">-- Select Class --</option>
              {classesList.map(cls => (
                <option key={cls.id} value={cls.id}>{cls.name} ({cls.branch_name})</option>
              ))}
            </select>
          </div>

          <div style={{ flex: 1, minWidth: '200px', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
             <label style={{ fontSize: '0.875rem', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)' }}>
              <CalendarIcon size={16} style={{ color: 'var(--color-text-muted)' }} /> Date
            </label>
            <input 
              type="date" 
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
              style={{ width: '100%', padding: '0.625rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', outline: 'none', backgroundColor: 'var(--color-bg-secondary)', color: 'var(--color-text-primary)' }}
            />
          </div>
          
        </CardContent>
      </Card>

      {!selectedClass ? (
        <div style={{ textAlign: 'center', padding: 'var(--spacing-xl)', color: 'var(--color-text-muted)' }}>
          Please select a class from the dropdown above to view students.
        </div>
      ) : loading ? (
        <div style={{ textAlign: 'center', padding: 'var(--spacing-xl)', color: 'var(--color-text-muted)' }}>Loading student roster...</div>
      ) : students.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 'var(--spacing-xl)', color: 'var(--color-text-muted)' }}>
          No students are currently mapped to this class.
        </div>
      ) : (
        <Card noPadding>
          <Table>
            <TableHeader>
              <TableHead>Student Name</TableHead>
              <TableHead>Attendance Marking</TableHead>
            </TableHeader>
            <TableBody>
              {students.map(student => (
                <TableRow key={student.student_id}>
                  <TableCell>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', fontWeight: '500' }}>
                      <Users size={16} style={{ color: 'var(--color-text-muted)' }} />
                      {student.student_name}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', color: attendanceData[student.student_id] === 'present' ? 'var(--color-success)' : 'inherit' }}>
                        <input 
                          type="radio" 
                          name={`status-${student.student_id}`} 
                          value="present" 
                          checked={attendanceData[student.student_id] === 'present'}
                          onChange={() => handleStatusChange(student.student_id, 'present')}
                        /> Present
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', color: attendanceData[student.student_id] === 'absent' ? 'var(--color-danger)' : 'inherit' }}>
                        <input 
                          type="radio" 
                          name={`status-${student.student_id}`} 
                          value="absent"
                          checked={attendanceData[student.student_id] === 'absent'}
                          onChange={() => handleStatusChange(student.student_id, 'absent')}
                        /> Absent
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', color: attendanceData[student.student_id] === 'late' ? 'var(--color-warning)' : 'inherit' }}>
                        <input 
                          type="radio" 
                          name={`status-${student.student_id}`} 
                          value="late"
                          checked={attendanceData[student.student_id] === 'late'}
                          onChange={() => handleStatusChange(student.student_id, 'late')}
                        /> Late
                      </label>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          
          {(user?.role === 'company_admin' || user?.role === 'branch_admin' || user?.role === 'teacher') && (
            <div style={{ padding: 'var(--spacing-lg)', borderTop: '1px solid var(--color-border)', display: 'flex', justifyContent: 'flex-end', backgroundColor: 'var(--color-bg-primary)' }}>
              <Button icon={Save} onClick={handleSave} isLoading={saving}>
                Save Attendance Records
              </Button>
            </div>
          )}
        </Card>
      )}
    </div>
  );
};

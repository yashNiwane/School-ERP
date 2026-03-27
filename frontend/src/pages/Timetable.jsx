import React, { useState, useEffect } from 'react';
import { Plus, Trash2, CalendarDays, Clock } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { classService } from '../api/classes';
import { userService } from '../api/users';
import { timetableService } from '../api/timetable';
import { useAuth } from '../context/AuthContext';
import './Timetable.css';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const Timetable = () => {
  const { user } = useAuth();
  const [classesList, setClassesList] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [slots, setSlots] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [loading, setLoading] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    class_id: '',
    day_of_week: 'Monday',
    start_time: '08:00',
    end_time: '09:00',
    subject_name: '',
    teacher_id: '',
    room: ''
  });

  const canEdit = user?.role === 'company_admin' || user?.role === 'branch_admin';
  const isReadOnly = user?.role === 'parent' || user?.role === 'student';

  useEffect(() => {
    fetchClasses();
    if (canEdit) fetchTeachers();
  }, []);

  useEffect(() => {
    fetchSlots();
  }, [selectedClass]);

  const fetchClasses = async () => {
    try {
      const data = await classService.getClasses();
      setClassesList(data);
      if (data.length > 0 && !selectedClass) setSelectedClass(data[0].id);
    } catch (err) {
      console.error('Failed to load classes');
    }
  };

  const fetchTeachers = async () => {
    try {
      const data = await userService.getUsers();
      setTeachers(data.filter(u => u.role === 'teacher' || u.role === 'branch_admin'));
    } catch (err) {
      console.error('Failed to load teachers');
    }
  };

  const fetchSlots = async () => {
    setLoading(true);
    try {
      const data = await timetableService.getTimetable(selectedClass);
      setSlots(data);
    } catch (err) {
      console.error('Failed to load timetable');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await timetableService.createSlot({ ...formData, class_id: formData.class_id || selectedClass });
      setIsModalOpen(false);
      setFormData({ class_id: '', day_of_week: 'Monday', start_time: '08:00', end_time: '09:00', subject_name: '', teacher_id: '', room: '' });
      fetchSlots();
    } catch (err) {
      console.error('Failed to create slot');
      alert('Error saving timetable slot');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Remove this timetable slot?')) {
      try {
        await timetableService.deleteSlot(id);
        fetchSlots();
      } catch (err) {
        console.error('Failed to delete slot');
      }
    }
  };

  // Group slots by day for grid rendering
  const slotsByDay = DAYS.reduce((acc, day) => {
    acc[day] = slots.filter(s => s.day_of_week === day).sort((a, b) => a.start_time.localeCompare(b.start_time));
    return acc;
  }, {});

  const formatTime = (t) => {
    if (!t) return '';
    const [h, m] = t.split(':');
    const hour = parseInt(h);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    return `${hour % 12 || 12}:${m} ${ampm}`;
  };

  return (
    <div className="timetable-page animate-fade-in">
      {/* Header */}
      <div className="timetable-header">
        <div>
          <h1 style={{ marginBottom: 'var(--spacing-xs)' }}>Weekly Timetable</h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>
            {isReadOnly ? 'Your class schedule for the week.' : 'Create and manage weekly class schedules.'}
          </p>
        </div>
        <div className="timetable-controls">
          {classesList.length > 0 && (
            <select
              value={selectedClass}
              onChange={e => setSelectedClass(e.target.value)}
              className="timetable-class-select"
            >
              <option value="">All Classes</option>
              {classesList.map(cls => (
                <option key={cls.id} value={cls.id}>{cls.name}</option>
              ))}
            </select>
          )}
          {canEdit && (
            <Button icon={Plus} onClick={() => setIsModalOpen(true)}>
              Add Slot
            </Button>
          )}
        </div>
      </div>

      {/* Weekly Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 'var(--spacing-xl)', color: 'var(--color-text-muted)' }}>
          Loading schedule...
        </div>
      ) : (
        <div className="timetable-grid">
          {DAYS.map(day => (
            <div key={day} className="timetable-day-col">
              <div className="timetable-day-header">
                <CalendarDays size={14} />
                {day}
              </div>
              <div className="timetable-slots">
                {slotsByDay[day].length === 0 ? (
                  <div className="timetable-empty-day">No classes</div>
                ) : (
                  slotsByDay[day].map(slot => (
                    <div key={slot.id} className="timetable-slot">
                      <div className="slot-subject">{slot.subject_name}</div>
                      <div className="slot-time">
                        <Clock size={11} />
                        {formatTime(slot.start_time)} – {formatTime(slot.end_time)}
                      </div>
                      {slot.teacher_name && (
                        <div className="slot-teacher">
                          {slot.teacher_name}
                          {slot.teacher_designation && (
                            <span style={{ opacity: 0.75, fontSize: '0.65rem', marginLeft: '3px' }}>· {slot.teacher_designation}</span>
                          )}
                        </div>
                      )}
                      {slot.room && (
                        <div className="slot-room">Room {slot.room}</div>
                      )}
                      {!selectedClass && (
                        <div className="slot-class-tag">{slot.class_name}</div>
                      )}
                      {canEdit && (
                        <button
                          className="slot-delete-btn"
                          onClick={() => handleDelete(slot.id)}
                          title="Remove slot"
                        >
                          <Trash2 size={12} />
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Slot Modal */}
      {canEdit && (
        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Timetable Slot">
          <form onSubmit={handleSubmit}>

            <div style={{ marginBottom: 'var(--spacing-md)', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
              <label style={{ fontSize: '0.875rem', fontWeight: 500 }}>Class</label>
              <select
                value={formData.class_id || selectedClass}
                onChange={e => setFormData({ ...formData, class_id: e.target.value })}
                required
                style={{ padding: '0.625rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', outline: 'none', backgroundColor: 'var(--color-bg-secondary)', color: 'var(--color-text-primary)' }}
              >
                <option value="">-- Select Class --</option>
                {classesList.map(c => <option key={c.id} value={c.id}>{c.name} ({c.branch_name})</option>)}
              </select>
            </div>

            <div style={{ marginBottom: 'var(--spacing-md)', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
              <label style={{ fontSize: '0.875rem', fontWeight: 500 }}>Day of Week</label>
              <select
                value={formData.day_of_week}
                onChange={e => setFormData({ ...formData, day_of_week: e.target.value })}
                style={{ padding: '0.625rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', outline: 'none', backgroundColor: 'var(--color-bg-secondary)', color: 'var(--color-text-primary)' }}
              >
                {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
                <label style={{ fontSize: '0.875rem', fontWeight: 500 }}>Start Time</label>
                <input
                  type="time"
                  value={formData.start_time}
                  onChange={e => setFormData({ ...formData, start_time: e.target.value })}
                  required
                  style={{ padding: '0.625rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', outline: 'none', backgroundColor: 'var(--color-bg-secondary)', color: 'var(--color-text-primary)' }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
                <label style={{ fontSize: '0.875rem', fontWeight: 500 }}>End Time</label>
                <input
                  type="time"
                  value={formData.end_time}
                  onChange={e => setFormData({ ...formData, end_time: e.target.value })}
                  required
                  style={{ padding: '0.625rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', outline: 'none', backgroundColor: 'var(--color-bg-secondary)', color: 'var(--color-text-primary)' }}
                />
              </div>
            </div>

            <Input
              label="Subject / Period Name"
              placeholder="e.g. Mathematics"
              value={formData.subject_name}
              onChange={e => setFormData({ ...formData, subject_name: e.target.value })}
              required
            />

            <div style={{ marginBottom: 'var(--spacing-md)', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
              <label style={{ fontSize: '0.875rem', fontWeight: 500 }}>Assign Teacher (Optional)</label>
              <select
                value={formData.teacher_id}
                onChange={e => setFormData({ ...formData, teacher_id: e.target.value })}
                style={{ padding: '0.625rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', outline: 'none', backgroundColor: 'var(--color-bg-secondary)', color: 'var(--color-text-primary)' }}
              >
                <option value="">-- No Teacher Assigned --</option>
                {teachers.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.name}{t.designation ? ` · ${t.designation}` : ''}
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Room / Location (Optional)"
              placeholder="e.g. Room 101 / Lab B"
              value={formData.room}
              onChange={e => setFormData({ ...formData, room: e.target.value })}
            />

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-sm)', marginTop: 'var(--spacing-lg)' }}>
              <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button type="submit" isLoading={submitting}>Save Slot</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { Plus, MapPin, Building2, Trash2 } from 'lucide-react';
import { Card, CardHeader, CardContent } from '../components/ui/Card';
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '../components/ui/Table';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { branchService } from '../api/branches';
import { useAuth } from '../context/AuthContext';

export const Branches = () => {
  const { user } = useAuth();
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', location: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchBranches();
  }, []);

  const fetchBranches = async () => {
    setLoading(true);
    try {
      const data = await branchService.getAll();
      setBranches(data);
    } catch (err) {
      console.error('Failed to load branches');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBranch = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await branchService.create(formData);
      setIsModalOpen(false);
      setFormData({ name: '', location: '' });
      fetchBranches();
    } catch (err) {
      console.error('Error creating branch');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this branch?')) {
      try {
        await branchService.delete(id);
        fetchBranches();
      } catch (err) {
        console.error('Failed to delete branch');
      }
    }
  };

  return (
    <div className="branches-page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-lg)' }}>
        <div>
          <h1 style={{ marginBottom: 'var(--spacing-xs)' }}>Branches</h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>Manage all school locations under your company.</p>
        </div>
        {user?.role === 'company_admin' && (
          <Button icon={Plus} onClick={() => setIsModalOpen(true)}>
            Add Branch
          </Button>
        )}
      </div>

      <Card noPadding>
        {loading ? (
          <div style={{ padding: 'var(--spacing-xl)', textAlign: 'center' }}>Loading branches...</div>
        ) : branches.length === 0 ? (
          <div style={{ padding: 'var(--spacing-xl)', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
            No branches found. Create your first branch to get started.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableHead>Branch Name</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Created</TableHead>
              {user?.role === 'company_admin' && <TableHead style={{ textAlign: 'right' }}>Actions</TableHead>}
            </TableHeader>
            <TableBody>
              {branches.map(branch => (
                <TableRow key={branch.id}>
                  <TableCell>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', fontWeight: '500' }}>
                      <Building2 size={16} style={{ color: 'var(--color-text-muted)' }} />
                      {branch.name}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' }}>
                      <MapPin size={16} style={{ color: 'var(--color-text-muted)' }} />
                      {branch.location || 'N/A'}
                    </div>
                  </TableCell>
                  <TableCell>{new Date(branch.created_at).toLocaleDateString()}</TableCell>
                  {user?.role === 'company_admin' && (
                    <TableCell style={{ textAlign: 'right' }}>
                      <Button variant="ghost" size="sm" icon={Trash2} onClick={() => handleDelete(branch.id)} style={{ color: 'var(--color-danger)' }}>
                        Delete
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        title="Add New Branch"
      >
        <form onSubmit={handleCreateBranch}>
          <Input 
            label="Branch Name"
            placeholder="e.g. Daisy College - King Town"
            value={formData.name}
            onChange={e => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <Input 
            label="Location (Optional)"
            placeholder="e.g. East London"
            value={formData.location}
            onChange={e => setFormData({ ...formData, location: e.target.value })}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-sm)', marginTop: 'var(--spacing-lg)' }}>
            <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={submitting}>
              Create Branch
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

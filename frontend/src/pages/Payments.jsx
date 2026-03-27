import React, { useState, useEffect } from 'react';
import { CreditCard, Plus, CheckCircle, Clock, Layers, Zap, Trash2, RefreshCw } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '../components/ui/Table';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { paymentService } from '../api/payments';
import { feeHeadService } from '../api/feeHeads';
import { branchService } from '../api/branches';
import { studentService } from '../api/students';
import { useAuth } from '../context/AuthContext';
import './Payments.css';

const FREQUENCY_LABELS = {
  'monthly': 'Monthly',
  'quarterly': 'Quarterly',
  'yearly': 'Yearly',
  'one-time': 'One-Time'
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

export const Payments = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('ledger'); // 'ledger' | 'fee-structure'

  const [payments, setPayments] = useState([]);
  const [feeHeads, setFeeHeads] = useState([]);
  const [branches, setBranches] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Ledger modal (manual invoice)
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [invoiceForm, setInvoiceForm] = useState({ fee_head_id: '', student_id: '', branch_id: '', amount: '', description: '', due_date: '' });

  // Fee head modal
  const [isFeeHeadModalOpen, setIsFeeHeadModalOpen] = useState(false);
  const [feeHeadForm, setFeeHeadForm] = useState({ branch_id: '', name: '', amount: '', frequency: 'monthly', description: '' });

  // Bulk generate modal
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [bulkForm, setBulkForm] = useState({ fee_head_id: '', due_date: '' });
  const [bulkResult, setBulkResult] = useState(null);

  const [submitting, setSubmitting] = useState(false);

  const canCreate = user?.role === 'company_admin' || user?.role === 'branch_admin';

  useEffect(() => { fetchAll(); }, [user]);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const promises = [paymentService.getPayments()];
      if (canCreate) {
        promises.push(feeHeadService.getFeeHeads(), branchService.getAll(), studentService.getStudents());
      }
      const [payData, fhData = [], brData = [], stuData = []] = await Promise.all(promises);
      setPayments(payData);
      setFeeHeads(fhData);
      setBranches(brData);
      setStudents(stuData);
    } catch (err) {
      console.error('Failed to load payment data');
    } finally {
      setLoading(false);
    }
  };

  // Auto-fill amount when fee head is selected
  const handleInvoiceFeeHeadChange = (fhId) => {
    const fh = feeHeads.find(f => f.id === fhId);
    setInvoiceForm(prev => ({
      ...prev,
      fee_head_id: fhId,
      amount: fh ? fh.amount : prev.amount,
      description: fh ? fh.name : prev.description,
      branch_id: fh ? fh.branch_id : prev.branch_id
    }));
  };

  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await paymentService.createPayment({
        student_id: invoiceForm.student_id,
        branch_id: invoiceForm.branch_id,
        amount: invoiceForm.amount,
        description: invoiceForm.description,
        due_date: invoiceForm.due_date,
        fee_head_id: invoiceForm.fee_head_id || null
      });
      setIsInvoiceModalOpen(false);
      setInvoiceForm({ fee_head_id: '', student_id: '', branch_id: '', amount: '', description: '', due_date: '' });
      fetchAll();
    } catch (err) {
      alert('Error creating invoice');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateFeeHead = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await feeHeadService.createFeeHead(feeHeadForm);
      setIsFeeHeadModalOpen(false);
      setFeeHeadForm({ branch_id: '', name: '', amount: '', frequency: 'monthly', description: '' });
      fetchAll();
    } catch (err) {
      alert('Error creating fee structure');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteFeeHead = async (id) => {
    if (window.confirm('Deactivate this fee head? Past invoices remain unaffected.')) {
      await feeHeadService.deleteFeeHead(id);
      fetchAll();
    }
  };

  const handleBulkGenerate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setBulkResult(null);
    try {
      const result = await feeHeadService.generateBulkInvoices(bulkForm);
      setBulkResult(result);
      fetchAll();
    } catch (err) {
      alert('Bulk generation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkPaid = async (id) => {
    if (window.confirm('Mark this invoice as paid?')) {
      await paymentService.markAsPaid(id);
      fetchAll();
    }
  };

  const totalPending = payments.filter(p => p.status === 'pending').reduce((s, p) => s + parseFloat(p.amount), 0);
  const totalCollected = payments.filter(p => p.status === 'paid').reduce((s, p) => s + parseFloat(p.amount), 0);

  return (
    <div className="payments-page animate-fade-in">
      {/* Header */}
      <div className="payments-header">
        <div>
          <h1 style={{ marginBottom: 'var(--spacing-xs)' }}>Payments & Fees</h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>
            Manage fee structures, generate invoices, and track collections.
          </p>
        </div>
        {canCreate && (
          <div style={{ display: 'flex', gap: 'var(--spacing-sm)', flexWrap: 'wrap' }}>
            {activeTab === 'ledger' && (
              <Button variant="secondary" icon={Plus} onClick={() => setIsInvoiceModalOpen(true)}>
                New Invoice
              </Button>
            )}
            {activeTab === 'fee-structure' && (
              <>
                <Button variant="secondary" icon={Zap} onClick={() => { setBulkResult(null); setIsBulkModalOpen(true); }}>
                  Bulk Generate
                </Button>
                <Button icon={Plus} onClick={() => setIsFeeHeadModalOpen(true)}>
                  Add Fee Head
                </Button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Summary Cards */}
      {canCreate && (
        <div className="payments-summary">
          <div className="pay-stat-card">
            <div className="pay-stat-label">Total Pending</div>
            <div className="pay-stat-value pending">{formatCurrency(totalPending)}</div>
            <div className="pay-stat-sub">{payments.filter(p => p.status === 'pending').length} invoices</div>
          </div>
          <div className="pay-stat-card">
            <div className="pay-stat-label">Total Collected</div>
            <div className="pay-stat-value collected">{formatCurrency(totalCollected)}</div>
            <div className="pay-stat-sub">{payments.filter(p => p.status === 'paid').length} paid</div>
          </div>
          <div className="pay-stat-card">
            <div className="pay-stat-label">Fee Structures</div>
            <div className="pay-stat-value">{feeHeads.filter(f => f.is_active).length}</div>
            <div className="pay-stat-sub">active fee heads</div>
          </div>
        </div>
      )}

      {/* Tabs */}
      {canCreate && (
        <div className="payments-tabs">
          <button
            className={`tab-btn ${activeTab === 'ledger' ? 'active' : ''}`}
            onClick={() => setActiveTab('ledger')}
          >
            <CreditCard size={15} /> Ledger
          </button>
          <button
            className={`tab-btn ${activeTab === 'fee-structure' ? 'active' : ''}`}
            onClick={() => setActiveTab('fee-structure')}
          >
            <Layers size={15} /> Fee Structure
          </button>
        </div>
      )}

      {/* ── LEDGER TAB ── */}
      {(activeTab === 'ledger' || !canCreate) && (
        <Card noPadding>
          {loading ? (
            <div style={{ padding: 'var(--spacing-xl)', textAlign: 'center', color: 'var(--color-text-muted)' }}>Loading...</div>
          ) : payments.length === 0 ? (
            <div style={{ padding: 'var(--spacing-xl)', textAlign: 'center', color: 'var(--color-text-muted)' }}>No payment records found.</div>
          ) : (
            <Table>
              <TableHeader>
                <TableHead>Description</TableHead>
                <TableHead>Student</TableHead>
                <TableHead>Branch</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Status</TableHead>
                {canCreate && <TableHead style={{ textAlign: 'right' }}>Action</TableHead>}
              </TableHeader>
              <TableBody>
                {payments.map(p => (
                  <TableRow key={p.id}>
                    <TableCell>
                      <div style={{ fontWeight: 500 }}>{p.description || 'School Fees'}</div>
                      {p.fee_head_id && <div style={{ fontSize: '0.7rem', color: 'var(--color-primary)', marginTop: '2px' }}>🏷 Fee Head Linked</div>}
                    </TableCell>
                    <TableCell style={{ color: 'var(--color-text-secondary)' }}>{p.student_name}</TableCell>
                    <TableCell style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>{p.branch_name}</TableCell>
                    <TableCell style={{ fontWeight: 600 }}>{formatCurrency(p.amount)}</TableCell>
                    <TableCell style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>{new Date(p.due_date).toLocaleDateString('en-IN')}</TableCell>
                    <TableCell>
                      {p.status === 'paid' ? (
                        <span className="status-badge paid"><CheckCircle size={11} /> Paid</span>
                      ) : (
                        <span className="status-badge pending"><Clock size={11} /> Pending</span>
                      )}
                    </TableCell>
                    {canCreate && (
                      <TableCell style={{ textAlign: 'right' }}>
                        {p.status === 'pending' && (
                          <Button variant="ghost" size="sm" onClick={() => handleMarkPaid(p.id)}>Mark Paid</Button>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>
      )}

      {/* ── FEE STRUCTURE TAB ── */}
      {activeTab === 'fee-structure' && canCreate && (
        <Card noPadding>
          {feeHeads.filter(f => f.is_active).length === 0 ? (
            <div style={{ padding: 'var(--spacing-xl)', textAlign: 'center', color: 'var(--color-text-muted)' }}>
              No fee heads defined yet. Click "Add Fee Head" to create one.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableHead>Fee Head Name</TableHead>
                <TableHead>Branch</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Frequency</TableHead>
                <TableHead>Description</TableHead>
                <TableHead style={{ textAlign: 'right' }}>Actions</TableHead>
              </TableHeader>
              <TableBody>
                {feeHeads.filter(f => f.is_active).map(fh => (
                  <TableRow key={fh.id}>
                    <TableCell style={{ fontWeight: 600 }}>{fh.name}</TableCell>
                    <TableCell style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>{fh.branch_name}</TableCell>
                    <TableCell style={{ fontWeight: 700, color: 'var(--color-primary)' }}>{formatCurrency(fh.amount)}</TableCell>
                    <TableCell>
                      <span className="freq-badge">{FREQUENCY_LABELS[fh.frequency]}</span>
                    </TableCell>
                    <TableCell style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>
                      {fh.description || '—'}
                    </TableCell>
                    <TableCell style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-xs)' }}>
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={Zap}
                          onClick={() => { setBulkForm({ fee_head_id: fh.id, due_date: '' }); setBulkResult(null); setIsBulkModalOpen(true); }}
                        >
                          Generate
                        </Button>
                        <Button variant="ghost" size="sm" icon={Trash2} onClick={() => handleDeleteFeeHead(fh.id)} style={{ color: 'var(--color-danger)' }}>
                          Remove
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>
      )}

      {/* ── MODALS ── */}

      {/* New Invoice Modal */}
      <Modal isOpen={isInvoiceModalOpen} onClose={() => setIsInvoiceModalOpen(false)} title="Create Invoice">
        <form onSubmit={handleCreateInvoice}>
          <div style={{ marginBottom: 'var(--spacing-md)', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 500 }}>Fee Head (auto-fills amount)</label>
            <select
              value={invoiceForm.fee_head_id}
              onChange={e => handleInvoiceFeeHeadChange(e.target.value)}
              style={{ padding: '0.625rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', outline: 'none', backgroundColor: 'var(--color-bg-secondary)', color: 'var(--color-text-primary)' }}
            >
              <option value="">-- Manual / No Fee Head --</option>
              {feeHeads.filter(f => f.is_active).map(fh => (
                <option key={fh.id} value={fh.id}>{fh.name} – {formatCurrency(fh.amount)} ({fh.branch_name})</option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: 'var(--spacing-md)', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 500 }}>Branch</label>
            <select
              value={invoiceForm.branch_id}
              onChange={e => setInvoiceForm(p => ({ ...p, branch_id: e.target.value, student_id: '' }))}
              required
              style={{ padding: '0.625rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', outline: 'none', backgroundColor: 'var(--color-bg-secondary)', color: 'var(--color-text-primary)' }}
            >
              <option value="">-- Select Branch --</option>
              {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>

          <div style={{ marginBottom: 'var(--spacing-md)', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 500 }}>Student</label>
            <select
              value={invoiceForm.student_id}
              onChange={e => setInvoiceForm(p => ({ ...p, student_id: e.target.value }))}
              required
              disabled={!invoiceForm.branch_id}
              style={{ padding: '0.625rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', outline: 'none', backgroundColor: 'var(--color-bg-secondary)', color: 'var(--color-text-primary)' }}
            >
              <option value="">-- Select Student --</option>
              {students.filter(s => s.branch_id === invoiceForm.branch_id).map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          <Input label="Description" placeholder="e.g. Tuition Fee – June" value={invoiceForm.description} onChange={e => setInvoiceForm(p => ({ ...p, description: e.target.value }))} required />
          <Input label="Amount (₹)" type="number" step="0.01" placeholder="5000" value={invoiceForm.amount} onChange={e => setInvoiceForm(p => ({ ...p, amount: e.target.value }))} required />
          <Input label="Due Date" type="date" value={invoiceForm.due_date} onChange={e => setInvoiceForm(p => ({ ...p, due_date: e.target.value }))} required />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-sm)', marginTop: 'var(--spacing-lg)' }}>
            <Button variant="secondary" type="button" onClick={() => setIsInvoiceModalOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={submitting}>Create Invoice</Button>
          </div>
        </form>
      </Modal>

      {/* Add Fee Head Modal */}
      <Modal isOpen={isFeeHeadModalOpen} onClose={() => setIsFeeHeadModalOpen(false)} title="Add Fee Head">
        <form onSubmit={handleCreateFeeHead}>
          <div style={{ marginBottom: 'var(--spacing-md)', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 500 }}>Branch</label>
            <select value={feeHeadForm.branch_id} onChange={e => setFeeHeadForm(p => ({ ...p, branch_id: e.target.value }))} required
              style={{ padding: '0.625rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', outline: 'none', backgroundColor: 'var(--color-bg-secondary)', color: 'var(--color-text-primary)' }}>
              <option value="">-- Select Branch --</option>
              {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <Input label="Fee Head Name" placeholder="e.g. Monthly Tuition Fee" value={feeHeadForm.name} onChange={e => setFeeHeadForm(p => ({ ...p, name: e.target.value }))} required />
          <Input label="Standard Amount (₹)" type="number" step="0.01" placeholder="5000" value={feeHeadForm.amount} onChange={e => setFeeHeadForm(p => ({ ...p, amount: e.target.value }))} required />
          <div style={{ marginBottom: 'var(--spacing-md)', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 500 }}>Frequency</label>
            <select value={feeHeadForm.frequency} onChange={e => setFeeHeadForm(p => ({ ...p, frequency: e.target.value }))}
              style={{ padding: '0.625rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', outline: 'none', backgroundColor: 'var(--color-bg-secondary)', color: 'var(--color-text-primary)' }}>
              <option value="monthly">Monthly</option>
              <option value="quarterly">Quarterly</option>
              <option value="yearly">Yearly</option>
              <option value="one-time">One-Time</option>
            </select>
          </div>
          <Input label="Description (Optional)" placeholder="Additional notes" value={feeHeadForm.description} onChange={e => setFeeHeadForm(p => ({ ...p, description: e.target.value }))} />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-sm)', marginTop: 'var(--spacing-lg)' }}>
            <Button variant="secondary" type="button" onClick={() => setIsFeeHeadModalOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={submitting}>Save Fee Head</Button>
          </div>
        </form>
      </Modal>

      {/* Bulk Generate Modal */}
      <Modal isOpen={isBulkModalOpen} onClose={() => { setIsBulkModalOpen(false); setBulkResult(null); }} title="Bulk Generate Invoices">
        <form onSubmit={handleBulkGenerate}>
          <div style={{ marginBottom: 'var(--spacing-md)', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 500 }}>Select Fee Head</label>
            <select value={bulkForm.fee_head_id} onChange={e => setBulkForm(p => ({ ...p, fee_head_id: e.target.value }))} required
              style={{ padding: '0.625rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', outline: 'none', backgroundColor: 'var(--color-bg-secondary)', color: 'var(--color-text-primary)' }}>
              <option value="">-- Select Fee Head --</option>
              {feeHeads.filter(f => f.is_active).map(fh => (
                <option key={fh.id} value={fh.id}>{fh.name} – {formatCurrency(fh.amount)} ({fh.branch_name})</option>
              ))}
            </select>
          </div>
          <Input label="Due Date" type="date" value={bulkForm.due_date} onChange={e => setBulkForm(p => ({ ...p, due_date: e.target.value }))} required />
          <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-md)' }}>
            This will generate one pending invoice for <strong>every student</strong> enrolled in the selected fee head's branch.
          </p>

          {bulkResult && (
            <div style={{ background: 'var(--color-primary-light)', border: '1px solid var(--color-primary)', borderRadius: 'var(--radius-md)', padding: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)', color: 'var(--color-primary)', fontWeight: 600 }}>
              ✅ {bulkResult.message}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-sm)', marginTop: 'var(--spacing-md)' }}>
            <Button variant="secondary" type="button" onClick={() => { setIsBulkModalOpen(false); setBulkResult(null); }}>Close</Button>
            <Button type="submit" icon={Zap} isLoading={submitting}>Generate All Invoices</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { Users, GraduationCap, Building2, TrendingUp, ChevronRight, PlusCircle, UserPlus, Building } from 'lucide-react';
import { Card, CardHeader, CardContent } from '../components/ui/Card';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { dashboardService } from '../api/dashboard';
import './Dashboard.css';

export const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ students: 0, branches: 0, staff: 0, revenue: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await dashboardService.getStats();
        setStats(data);
      } catch (err) {
        console.error('Failed to load dashboard stats');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const formatINR = (value) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
  };

  const statCards = [
    { title: 'Total Students', value: loading ? '...' : stats.students.toString(), icon: GraduationCap, colorClass: 'primary' },
    { title: 'Active Branches', value: loading ? '...' : stats.branches.toString(), icon: Building2, colorClass: 'success' },
    { title: 'Total Staff', value: loading ? '...' : stats.staff.toString(), icon: Users, colorClass: 'warning' },
    { title: 'Total Revenue', value: loading ? '...' : formatINR(stats.revenue), icon: TrendingUp, colorClass: 'danger' },
  ];

  const quickActions = [
    { label: 'Register New Student', icon: PlusCircle, path: '/students', colorWrap: 'var(--color-primary)' },
    ...(user?.role === 'company_admin' ? [{ label: 'Add School Branch', icon: Building, path: '/branches', colorWrap: 'var(--color-success)' }] : []),
    { label: 'Invite Staff Member', icon: UserPlus, path: '/staff', colorWrap: 'var(--color-warning)' },
  ];

  return (
    <div className="dashboard-page animate-fade-in">
      {/* Upper text explicitly removed to make logic super minimal and data-focused as requested */}
      
      <div className="dashboard-stats-grid">
        {statCards.map((stat, index) => (
          <Card key={index} className="stat-card" noPadding>
            <div className="stat-card-inner" style={{ marginBottom: 0 }}>
              <div className="stat-icon-wrapper" data-color={stat.colorClass}>
                <stat.icon size={24} strokeWidth={1.5} />
              </div>
              <div className="stat-content">
                <p className="stat-title">{stat.title}</p>
                <h3 className="stat-value">{stat.value}</h3>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="dashboard-main-grid">
        <Card className="dashboard-card-spacious">
          <CardHeader title="Recent Enrollments" />
          <CardContent className="no-pad-top">
            <div className="enrollment-list">
               {[1, 2, 3].map(i => (
                 <div key={i} className="enrollment-item">
                   <div className="enrollment-info">
                     <div className="enrollment-avatar">
                       <GraduationCap size={20} strokeWidth={1.5} />
                     </div>
                     <div className="enrollment-text">
                       <h4>New Student {i}</h4>
                       <p>Enrolled 2 hours ago</p>
                     </div>
                   </div>
                   <button className="text-btn" onClick={() => navigate('/students')}>View Profile</button>
                 </div>
               ))}
            </div>
          </CardContent>
        </Card>

        <Card className="dashboard-card-spacious">
          <CardHeader title="Quick Actions" />
          <CardContent className="no-pad-top">
            <div className="quick-actions-list">
              {quickActions.map((action, i) => (
                <div key={i} className="quick-action-item" onClick={() => navigate(action.path)}>
                  <div className="qa-left">
                     <div className="qa-icon" style={{ color: action.colorWrap, backgroundColor: `color-mix(in srgb, ${action.colorWrap} 10%, transparent)` }}>
                       <action.icon size={20} strokeWidth={1.6} />
                     </div>
                     <span className="qa-label">{action.label}</span>
                  </div>
                  <ChevronRight size={18} className="qa-chevron" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

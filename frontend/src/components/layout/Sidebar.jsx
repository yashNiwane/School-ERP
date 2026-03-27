import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Users, GraduationCap, Building2, CreditCard,
  Settings, LogOut, BookOpen, ClipboardCheck, Award, CalendarDays,
  BellDot, ChevronDown, UsersRound, Layers2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import './Sidebar.css';

const ALL = ['company_admin', 'branch_admin', 'teacher', 'parent', 'student'];
const ADMIN  = ['company_admin', 'branch_admin'];
const STAFF  = ['company_admin', 'branch_admin', 'teacher'];

// ── Navigation structure ─────────────────────────────────────────────────────
const NAV_GROUPS = [
  {
    label: null,
    items: [
      { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ALL, exact: true }
    ]
  },
  {
    label: 'People',
    icon: UsersRound,
    items: [
      { path: '/dashboard/branches', icon: Building2,    label: 'Branches', roles: ['company_admin'] },
      { path: '/dashboard/staff',    icon: Users,        label: 'Staff',    roles: ADMIN },
      { path: '/dashboard/parents',  icon: Users,        label: 'Parents',  roles: ADMIN },
      { path: '/dashboard/students', icon: GraduationCap,label: 'Students', roles: STAFF },
    ]
  },
  {
    label: 'Academics',
    icon: Layers2,
    items: [
      { path: '/dashboard/classes',    icon: BookOpen,      label: 'Classes',    roles: ALL },
      { path: '/dashboard/timetable',  icon: CalendarDays,  label: 'Timetable',  roles: ALL },
      { path: '/dashboard/attendance', icon: ClipboardCheck, label: 'Attendance', roles: ALL },
      { path: '/dashboard/academics',  icon: Award,         label: 'Academics',  roles: ALL },
    ]
  },
  {
    label: 'Finance',
    icon: CreditCard,
    items: [
      { path: '/dashboard/payments', icon: CreditCard, label: 'Payments', roles: ['company_admin', 'branch_admin', 'parent', 'student'] },
    ]
  },
  {
    label: null,
    items: [
      { path: '/dashboard/notifications', icon: BellDot, label: 'Notifications', roles: ALL, badge: true },
      { path: '/dashboard/settings',      icon: Settings, label: 'Settings',      roles: ADMIN },
    ]
  }
];

// ── NavGroup component ────────────────────────────────────────────────────────
const NavGroup = ({ group, userRole, unreadCount, onLinkClick }) => {
  const location = useLocation();

  const visibleItems = group.items.filter(item => item.roles.includes(userRole));
  if (visibleItems.length === 0) return null;

  // If no label — render items directly (standalone)
  if (!group.label) {
    return (
      <div className="nav-section">
        {visibleItems.map(item => (
          <NavItem key={item.path} item={item} unreadCount={unreadCount} onClick={onLinkClick} />
        ))}
      </div>
    );
  }

  // Check if any child is active to auto-expand
  const isGroupActive = visibleItems.some(item =>
    item.path === '/'
      ? location.pathname === '/'
      : location.pathname.startsWith(item.path)
  );

  const [open, setOpen] = useState(isGroupActive);
  const GroupIcon = group.icon;

  return (
    <div className="nav-section">
      <button
        className={`nav-group-header ${isGroupActive ? 'group-active' : ''}`}
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
      >
        {GroupIcon && <GroupIcon size={16} className="group-icon" />}
        <span className="group-label">{group.label}</span>
        <ChevronDown size={14} className={`group-chevron ${open ? 'open' : ''}`} />
      </button>

      <div className={`nav-group-children ${open ? 'open' : ''}`}>
        {visibleItems.map(item => (
          <NavItem key={item.path} item={item} unreadCount={unreadCount} onClick={onLinkClick} isChild />
        ))}
      </div>
    </div>
  );
};

// ── Single nav item ───────────────────────────────────────────────────────────
const NavItem = ({ item, unreadCount, onClick, isChild }) => (
  <NavLink
    to={item.path}
    end={item.exact}
    className={({ isActive }) => `nav-link ${isChild ? 'nav-link-child' : ''} ${isActive ? 'active' : ''}`}
    onClick={onClick}
  >
    <item.icon size={18} className="nav-icon" />
    <span className="nav-label">{item.label}</span>
    {item.badge && unreadCount > 0 && (
      <span className="nav-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>
    )}
  </NavLink>
);

// ── Sidebar ───────────────────────────────────────────────────────────────────
export const Sidebar = ({ isMobileOpen, toggleMobileSidebar }) => {
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();

  const handleLinkClick = () => {
    if (window.innerWidth <= 768) toggleMobileSidebar();
  };

  return (
    <>
      <div className={`sidebar-overlay ${isMobileOpen ? 'open' : ''}`} onClick={toggleMobileSidebar} />

      <aside className={`sidebar ${isMobileOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <GraduationCap size={26} className="logo-icon" />
            <span className="logo-text">School ERP</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {NAV_GROUPS.map((group, i) => (
            <NavGroup
              key={i}
              group={group}
              userRole={user?.role}
              unreadCount={unreadCount}
              onLinkClick={handleLinkClick}
            />
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="nav-link logout-btn" onClick={logout}>
            <LogOut size={18} className="nav-icon" />
            <span className="nav-label">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

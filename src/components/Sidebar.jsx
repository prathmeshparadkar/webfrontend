import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  HiOutlineViewGrid,
  HiOutlineTruck,
  HiOutlineDocumentText,
  HiOutlineUserGroup,
  HiOutlineShieldCheck,
  HiOutlineLogout
} from 'react-icons/hi';
import { TbShip } from 'react-icons/tb';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const navItems = [
    {
      section: 'Main',
      items: [
        { to: '/', icon: <HiOutlineViewGrid />, label: 'Dashboard', end: true }
      ]
    },
    {
      section: 'Management',
      items: [
        { to: '/shipments', icon: <HiOutlineTruck />, label: 'Shipments' },
        { to: '/documents', icon: <HiOutlineDocumentText />, label: 'Documents' },
        { to: '/clients', icon: <HiOutlineUserGroup />, label: 'Clients' },
        { to: '/compliance', icon: <HiOutlineShieldCheck />, label: 'Compliance' }
      ]
    }
  ];

  const getInitials = (name) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
  };

  const formatRole = (role) => {
    return role?.replace('_', ' ') || 'User';
  };

  return (
    <>
      <div className={`sidebar-overlay ${isOpen ? 'active' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">
            <TbShip />
          </div>
          <div>
            <h1>CustomsPort</h1>
            <span>Documentation Portal</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((section) => (
            <div key={section.section}>
              <div className="sidebar-section-title">{section.section}</div>
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                  onClick={onClose}
                >
                  <span className="sidebar-link-icon">{item.icon}</span>
                  {item.label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-user">
          <div className="sidebar-user-avatar">{getInitials(user?.name)}</div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{user?.name}</div>
            <div className="sidebar-user-role">{formatRole(user?.role)}</div>
          </div>
          <button className="sidebar-logout-btn" onClick={logout} title="Logout">
            <HiOutlineLogout />
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;

import { useLocation } from 'react-router-dom';
import { HiOutlineSearch, HiOutlineBell, HiOutlineMenu } from 'react-icons/hi';
import { useState, useEffect } from 'react';
import { getExpiringCertificates } from '../services/api';

const pageTitles = {
  '/': { title: 'Dashboard', subtitle: 'Overview of your customs operations' },
  '/dashboard': { title: 'Dashboard', subtitle: 'Overview of your customs operations' },
  '/shipments': { title: 'Shipments', subtitle: 'Manage import & export shipments' },
  '/documents': { title: 'Documents', subtitle: 'Customs documentation management' },
  '/clients': { title: 'Clients', subtitle: 'Client onboarding & management' },
  '/compliance': { title: 'Compliance', subtitle: 'Certificate tracking & alerts' }
};

const Header = ({ onMenuToggle }) => {
  const location = useLocation();
  const pageInfo = pageTitles[location.pathname] || { title: 'Portal', subtitle: '' };
  const [expiringCount, setExpiringCount] = useState(0);

  useEffect(() => {
    const fetchExpiring = async () => {
      try {
        const data = await getExpiringCertificates();
        setExpiringCount(data.length);
      } catch {
        // silently fail
      }
    };
    fetchExpiring();
  }, [location.pathname]);

  return (
    <header className="header">
      <div className="header-left">
        <button className="mobile-menu-btn" onClick={onMenuToggle}>
          <HiOutlineMenu />
        </button>
        <div>
          <h2 className="header-title">{pageInfo.title}</h2>
          <p className="header-subtitle">{pageInfo.subtitle}</p>
        </div>
      </div>
      <div className="header-right">
        <div className="header-search">
          <HiOutlineSearch className="header-search-icon" />
          <input type="text" placeholder="Search anything..." />
        </div>
        <button className="header-notification">
          <HiOutlineBell />
          {expiringCount > 0 && (
            <span className="header-notification-badge">{expiringCount}</span>
          )}
        </button>
      </div>
    </header>
  );
};

export default Header;

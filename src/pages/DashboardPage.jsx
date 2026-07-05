import { useEffect, useState } from 'react';
import { getDashboardStats } from '../services/api';
import {
  HiOutlineTruck,
  HiOutlineDocumentText,
  HiOutlineUserGroup,
  HiOutlineShieldCheck,
  HiOutlineExclamation,
  HiOutlineArrowRight,
} from 'react-icons/hi';
import { TbShip } from 'react-icons/tb';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { format, formatDistanceToNow } from 'date-fns';

const DashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await getDashboardStats();
      setData(res);
    } catch (error) {
      toast.error(error.message || 'Failed to load dashboard statistics.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!data) return null;

  const { stats, recentShipments, expiringCerts, shipmentsByStatus = {}, shipmentsByType = {} } = data;

  const statusList = [
    { key: 'pending', label: 'Pending', color: 'amber' },
    { key: 'in_transit', label: 'In Transit', color: 'blue' },
    { key: 'customs_clearance', label: 'Customs Clearance', color: 'purple' },
    { key: 'delivered', label: 'Delivered', color: 'green' },
    { key: 'cancelled', label: 'Cancelled', color: 'red' },
  ];

  const totalStatusCount = Object.values(shipmentsByStatus).reduce((a, b) => a + b, 0) || 1;

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1>Dashboard Overview</h1>
          <p>Real-time updates on customs operations, shipments, and documentation</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-card-header">
            <div className="stat-card-label">Total Shipments</div>
            <div className="stat-card-icon blue">
              <TbShip />
            </div>
          </div>
          <div className="stat-card-value">{stats.totalShipments}</div>
          <div className="stat-card-change positive">
            <span>{stats.activeShipments} active shipments</span>
          </div>
        </div>

        <div className="stat-card green">
          <div className="stat-card-header">
            <div className="stat-card-label">Total Clients</div>
            <div className="stat-card-icon green">
              <HiOutlineUserGroup />
            </div>
          </div>
          <div className="stat-card-value">{stats.totalClients}</div>
          <div className="stat-card-change positive">
            <span>Onboarded companies</span>
          </div>
        </div>

        <div className="stat-card purple">
          <div className="stat-card-header">
            <div className="stat-card-label">Documents Stored</div>
            <div className="stat-card-icon purple">
              <HiOutlineDocumentText />
            </div>
          </div>
          <div className="stat-card-value">{stats.totalDocuments}</div>
          <div className="stat-card-change positive">
            <span>PDF files generated & uploaded</span>
          </div>
        </div>

        <div className="stat-card amber">
          <div className="stat-card-header">
            <div className="stat-card-label">Expiring Certificates</div>
            <div className="stat-card-icon amber">
              <HiOutlineShieldCheck />
            </div>
          </div>
          <div className="stat-card-value">{stats.expiringCertificates}</div>
          <div className="stat-card-change negative">
            <span>{stats.expiredCertificates} expired certificates</span>
          </div>
        </div>
      </div>

      {/* Dashboard Charts & Insights Grid */}
      <div className="dashboard-grid">
        {/* Status Distribution (CSS Graph) */}
        <div className="dashboard-section">
          <h3>
            <HiOutlineTruck /> Shipment Distribution by Status
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '10px' }}>
            {statusList.map((status) => {
              const count = shipmentsByStatus[status.key] || 0;
              const percentage = Math.round((count / totalStatusCount) * 100);
              return (
                <div key={status.key} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{status.label}</span>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{count} ({percentage}%)</span>
                  </div>
                  <div style={{
                    width: '100%',
                    height: '8px',
                    background: 'rgba(255, 255, 255, 0.05)',
                    borderRadius: '4px',
                    overflow: 'hidden',
                    border: '1px solid rgba(255, 255, 255, 0.05)'
                  }}>
                    <div style={{
                      width: `${percentage}%`,
                      height: '100%',
                      background: `var(--accent-${status.color})`,
                      borderRadius: '4px',
                      transition: 'width 1s ease-out-in'
                    }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Shipment Types Chart */}
        <div className="dashboard-section">
          <h3>
            <TbShip /> Import vs Export Ratio
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', height: '100%', minHeight: '160px', padding: '10px 0' }}>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span className="badge badge-import" style={{ alignSelf: 'flex-start' }}>Import</span>
                <div style={{ fontSize: '1.5rem', fontWeight: '800' }}>{shipmentsByType.import || 0}</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span className="badge badge-export" style={{ alignSelf: 'flex-start' }}>Export</span>
                <div style={{ fontSize: '1.5rem', fontWeight: '800' }}>{shipmentsByType.export || 0}</div>
              </div>
            </div>
            {/* Visual representation: CSS ring or split bar */}
            <div style={{
              flex: 1.2,
              height: '120px',
              display: 'flex',
              borderRadius: '16px',
              overflow: 'hidden',
              border: '1px solid var(--glass-border)',
              background: 'rgba(255, 255, 255, 0.02)',
              position: 'relative'
            }}>
              {Object.keys(shipmentsByType).length === 0 ? (
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.8rem',
                  color: 'var(--text-muted)'
                }}>
                  No Data
                </div>
              ) : (
                <>
                  <div style={{
                    width: `${((shipmentsByType.import || 0) / ((shipmentsByType.import || 0) + (shipmentsByType.export || 0) || 1)) * 100}%`,
                    background: 'var(--gradient-blue)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.8rem',
                    fontWeight: '700',
                    color: '#fff'
                  }}>
                    {shipmentsByType.import > 0 && `${Math.round(((shipmentsByType.import || 0) / ((shipmentsByType.import || 0) + (shipmentsByType.export || 0) || 1)) * 100)}%`}
                  </div>
                  <div style={{
                    width: `${((shipmentsByType.export || 0) / ((shipmentsByType.import || 0) + (shipmentsByType.export || 0) || 1)) * 100}%`,
                    background: 'linear-gradient(135deg, #ec4899, #8b5cf6)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.8rem',
                    fontWeight: '700',
                    color: '#fff'
                  }}>
                    {shipmentsByType.export > 0 && `${Math.round(((shipmentsByType.export || 0) / ((shipmentsByType.import || 0) + (shipmentsByType.export || 0) || 1)) * 100)}%`}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Expiring Compliance Certificates Alerts */}
        <div className="dashboard-section dashboard-section-full">
          <h3>
            <HiOutlineShieldCheck /> Compliance Alert Center
          </h3>
          <div style={{ marginTop: '10px' }}>
            {expiringCerts.length === 0 ? (
              <div style={{
                textAlign: 'center',
                padding: '24px',
                color: 'var(--text-muted)',
                fontSize: '0.875rem'
              }}>
                All company certificates are active and compliant. No alerts.
              </div>
            ) : (
              expiringCerts.map((cert) => {
                const expiry = new Date(cert.expiryDate);
                const isExpired = expiry < new Date();
                return (
                  <div key={cert._id} className={`alert-card ${isExpired ? 'danger' : ''}`}>
                    <HiOutlineExclamation className="alert-card-icon" />
                    <div className="alert-card-content">
                      <div className="alert-card-title">
                        {cert.certificateName} - <span style={{ color: 'var(--text-secondary)' }}>{cert.client?.companyName || 'Unknown Client'}</span>
                      </div>
                      <div className="alert-card-subtitle">
                        {isExpired
                          ? `Expired on ${format(expiry, 'dd MMM yyyy')}`
                          : `Expires on ${format(expiry, 'dd MMM yyyy')} (${formatDistanceToNow(expiry, { addSuffix: true })})`
                        }
                      </div>
                    </div>
                    <div>
                      <span className={`badge ${isExpired ? 'badge-expired' : 'badge-expiring_soon'}`}>
                        {isExpired ? 'Expired' : 'Expiring Soon'}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Recent Shipments */}
        <div className="dashboard-section dashboard-section-full" style={{ overflowX: 'auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0 }}>
              <TbShip /> Recent Shipments Activity
            </h3>
            <Link to="/shipments" className="btn btn-secondary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              View All <HiOutlineArrowRight />
            </Link>
          </div>
          {recentShipments.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '24px',
              color: 'var(--text-muted)',
              fontSize: '0.875rem'
            }}>
              No shipments registered yet. Click "View All" to manage.
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Shipment ID</th>
                  <th>Client</th>
                  <th>Type</th>
                  <th>Route</th>
                  <th>Shipment Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentShipments.map((shipment) => (
                  <tr key={shipment._id}>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{shipment.shipmentId}</td>
                    <td>{shipment.client?.companyName || 'N/A'}</td>
                    <td>
                      <span className={`badge badge-${shipment.shipmentType}`}>
                        {shipment.shipmentType}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span>{shipment.originCountry}</span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>➔</span>
                        <span>{shipment.destinationCountry}</span>
                      </div>
                    </td>
                    <td>{format(new Date(shipment.shipmentDate), 'dd MMM yyyy')}</td>
                    <td>
                      <span className={`badge badge-${shipment.status}`}>
                        <span className="badge-dot"></span>
                        {shipment.status?.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;

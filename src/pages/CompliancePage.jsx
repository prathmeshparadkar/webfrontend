import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import {
  getCertificates,
  createCertificate,
  updateCertificate,
  deleteCertificate,
  getClients
} from '../services/api';
import {
  HiOutlineSearch,
  HiOutlinePlus,
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineX,
  HiOutlineShieldCheck,
  HiOutlineExclamation
} from 'react-icons/hi';
import toast from 'react-hot-toast';
import { format, formatDistanceToNow } from 'date-fns';

const CompliancePage = () => {
  const { user } = useAuth();
  const [certificates, setCertificates] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCert, setEditingCert] = useState(null);

  const isEditor = user?.role === 'admin' || user?.role === 'freight_forwarder';
  const isAdmin = user?.role === 'admin';

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm();

  useEffect(() => {
    fetchCertificates();
    if (isEditor) {
      fetchClients();
    }
  }, [search, statusFilter]);

  const fetchCertificates = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      const data = await getCertificates(params);
      setCertificates(data);
    } catch (error) {
      toast.error('Failed to load certificates.');
    } finally {
      setLoading(false);
    }
  };

  const fetchClients = async () => {
    try {
      const data = await getClients();
      setClients(data);
    } catch (error) {
      toast.error('Failed to load client company list.');
    }
  };

  const handleOpenModal = (cert = null) => {
    if (cert) {
      setEditingCert(cert);
      setValue('client', cert.client?._id);
      setValue('certificateName', cert.certificateName);
      setValue('certificateNumber', cert.certificateNumber || '');
      setValue('issuedDate', format(new Date(cert.issuedDate), 'yyyy-MM-dd'));
      setValue('expiryDate', format(new Date(cert.expiryDate), 'yyyy-MM-dd'));
    } else {
      setEditingCert(null);
      reset({
        client: '',
        certificateName: '',
        certificateNumber: '',
        issuedDate: format(new Date(), 'yyyy-MM-dd'),
        expiryDate: format(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd')
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingCert(null);
  };

  const onSubmit = async (formData) => {
    try {
      if (editingCert) {
        await updateCertificate(editingCert._id, formData);
        toast.success('Certificate details updated.');
      } else {
        await createCertificate(formData);
        toast.success('Compliance certificate added.');
      }
      fetchCertificates();
      handleCloseModal();
    } catch (error) {
      toast.error(error.message || 'Action failed.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this compliance certificate?')) return;
    try {
      await deleteCertificate(id);
      toast.success('Certificate deleted successfully.');
      fetchCertificates();
    } catch (error) {
      toast.error(error.message || 'Failed to delete certificate.');
    }
  };

  const expiringOrExpired = certificates.filter(
    (c) => c.status === 'expired' || c.status === 'expiring_soon'
  );

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1>Compliance & Certifications</h1>
          <p>Track import/export legal certifications, permits, and warning alerts</p>
        </div>
        {isEditor && (
          <button className="btn btn-primary" onClick={() => handleOpenModal()}>
            <HiOutlinePlus /> Add Certificate
          </button>
        )}
      </div>

      {/* Warning Center for Expired/Expiring Certificates */}
      {expiringOrExpired.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '10px' }}>
            Action Required: Compliance Expirations ({expiringOrExpired.length})
          </h3>
          {expiringOrExpired.map((cert) => {
            const isExpired = cert.status === 'expired';
            return (
              <div key={cert._id} className={`alert-card ${isExpired ? 'danger' : ''}`}>
                <HiOutlineExclamation className="alert-card-icon" />
                <div className="alert-card-content">
                  <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>
                    {cert.certificateName}
                  </span>{' '}
                  ({cert.certificateNumber || 'No Ref'}) for{' '}
                  <span style={{ fontWeight: '500', color: 'var(--text-secondary)' }}>
                    {cert.client?.companyName || 'Unknown Client'}
                  </span>
                  <div className="alert-card-subtitle">
                    {isExpired
                      ? `Expired on ${format(new Date(cert.expiryDate), 'dd MMM yyyy')}`
                      : `Expires on ${format(new Date(cert.expiryDate), 'dd MMM yyyy')} (${formatDistanceToNow(new Date(cert.expiryDate), { addSuffix: true })})`
                    }
                  </div>
                </div>
                <span className={`badge ${isExpired ? 'badge-expired' : 'badge-expiring_soon'}`}>
                  {isExpired ? 'Expired' : 'Expiring Soon'}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Filter and Table container */}
      <div className="table-container">
        <div className="table-header">
          <h3>Certificates Archive ({certificates.length})</h3>
          <div className="table-filters">
            <div className="table-search">
              <HiOutlineSearch className="table-search-icon" />
              <input
                type="text"
                placeholder="Search by name or serial..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="active">Active / Compliant</option>
              <option value="expiring_soon">Expiring Soon</option>
              <option value="expired">Expired</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="loading-spinner">
            <div className="spinner"></div>
          </div>
        ) : certificates.length === 0 ? (
          <div className="empty-state">
            <HiOutlineShieldCheck className="empty-state-icon" />
            <h4>No certificates found</h4>
            <p>Onboard compliance records to receive automated expiration warnings</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Certificate Name</th>
                <th>Serial Number</th>
                <th>Company</th>
                <th>Issued Date</th>
                <th>Expiry Date</th>
                <th>Compliance Status</th>
                {isEditor && <th style={{ textAlign: 'right' }}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {certificates.map((cert) => (
                <tr key={cert._id}>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    {cert.certificateName}
                  </td>
                  <td>{cert.certificateNumber || 'N/A'}</td>
                  <td>{cert.client?.companyName || 'N/A'}</td>
                  <td>{format(new Date(cert.issuedDate), 'dd MMM yyyy')}</td>
                  <td>{format(new Date(cert.expiryDate), 'dd MMM yyyy')}</td>
                  <td>
                    <span className={`badge badge-${cert.status}`}>
                      <span className="badge-dot"></span>
                      {cert.status?.replace('_', ' ')}
                    </span>
                  </td>
                  {isEditor && (
                    <td style={{ textAlign: 'right' }}>
                      <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                        <button
                          className="btn btn-secondary btn-icon btn-sm"
                          onClick={() => handleOpenModal(cert)}
                          title="Edit Details"
                        >
                          <HiOutlinePencil />
                        </button>
                        {isAdmin && (
                          <button
                            className="btn btn-danger btn-icon btn-sm"
                            onClick={() => handleDelete(cert._id)}
                            title="Delete Record"
                          >
                            <HiOutlineTrash />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Form Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>{editingCert ? 'Edit Certification Record' : 'Onboard Compliance Certificate'}</h3>
              <button className="modal-close" onClick={handleCloseModal}>
                <HiOutlineX />
              </button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="modal-body">
                {/* Client Select */}
                <div className="form-group">
                  <label className="form-label">Client Company *</label>
                  <select
                    className={`form-select ${errors.client ? 'error' : ''}`}
                    {...register('client', { required: 'Associated company is required' })}
                  >
                    <option value="">Select company</option>
                    {clients.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.companyName}
                      </option>
                    ))}
                  </select>
                  {errors.client && <span className="form-error">{errors.client.message}</span>}
                </div>

                {/* Certificate Name */}
                <div className="form-group">
                  <label className="form-label">Certificate Name *</label>
                  <input
                    type="text"
                    className={`form-input ${errors.certificateName ? 'error' : ''}`}
                    placeholder="e.g. Phytosanitary Import Permit"
                    {...register('certificateName', { required: 'Certificate name is required' })}
                  />
                  {errors.certificateName && (
                    <span className="form-error">{errors.certificateName.message}</span>
                  )}
                </div>

                {/* Serial/Certificate Number */}
                <div className="form-group">
                  <label className="form-label">Certificate / Permit Serial Number</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. CERT-2026-9812A"
                    {...register('certificateNumber')}
                  />
                </div>

                {/* Issued Date & Expiry Date */}
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Issued Date *</label>
                    <input
                      type="date"
                      className={`form-input ${errors.issuedDate ? 'error' : ''}`}
                      {...register('issuedDate', { required: 'Issued date is required' })}
                    />
                    {errors.issuedDate && (
                      <span className="form-error">{errors.issuedDate.message}</span>
                    )}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Expiry Date *</label>
                    <input
                      type="date"
                      className={`form-input ${errors.expiryDate ? 'error' : ''}`}
                      {...register('expiryDate', { required: 'Expiry date is required' })}
                    />
                    {errors.expiryDate && (
                      <span className="form-error">{errors.expiryDate.message}</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving...' : editingCert ? 'Save Changes' : 'Add Certificate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompliancePage;

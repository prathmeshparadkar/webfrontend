import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { getClients, createClient, updateClient, deleteClient } from '../services/api';
import {
  HiOutlineSearch,
  HiOutlinePlus,
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineX,
  HiOutlineMail,
  HiOutlinePhone,
  HiOutlineLocationMarker,
  HiOutlineUser
} from 'react-icons/hi';
import toast from 'react-hot-toast';

const ClientsPage = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm();

  useEffect(() => {
    fetchClients();
  }, [search]);

  const fetchClients = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      const data = await getClients(params);
      setClients(data);
    } catch (error) {
      toast.error(error.message || 'Failed to load clients.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (client = null) => {
    if (client) {
      setEditingClient(client);
      setValue('companyName', client.companyName);
      setValue('contactPerson', client.contactPerson);
      setValue('email', client.email);
      setValue('phone', client.phone);
      setValue('address', client.address);
    } else {
      setEditingClient(null);
      reset({
        companyName: '',
        contactPerson: '',
        email: '',
        phone: '',
        address: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingClient(null);
  };

  const onSubmit = async (formData) => {
    try {
      if (editingClient) {
        await updateClient(editingClient._id, formData);
        toast.success('Client updated successfully.');
      } else {
        await createClient(formData);
        toast.success('Client registered successfully.');
      }
      fetchClients();
      handleCloseModal();
    } catch (error) {
      toast.error(error.message || 'Action failed.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this client? This could impact related shipments.')) return;
    try {
      await deleteClient(id);
      toast.success('Client deleted successfully.');
      fetchClients();
    } catch (error) {
      toast.error(error.message || 'Failed to delete client.');
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1>Client Directory</h1>
          <p>Onboard and manage cargo exporters, importers, and consignees</p>
        </div>
        <button className="btn btn-primary" onClick={() => handleOpenModal()}>
          <HiOutlinePlus /> Onboard Client
        </button>
      </div>

      {/* Filter and search bar */}
      <div className="table-container">
        <div className="table-header">
          <h3>Registered Companies ({clients.length})</h3>
          <div className="table-filters">
            <div className="table-search">
              <HiOutlineSearch className="table-search-icon" />
              <input
                type="text"
                placeholder="Search by company or contact person..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="loading-spinner">
            <div className="spinner"></div>
          </div>
        ) : clients.length === 0 ? (
          <div className="empty-state">
            <HiOutlineUser className="empty-state-icon" />
            <h4>No clients found</h4>
            <p>Onboard a new company to associate with shipments and documents</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Company Name</th>
                <th>Contact Person</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Address</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((client) => (
                <tr key={client._id}>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    {client.companyName}
                  </td>
                  <td>{client.contactPerson}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <HiOutlineMail style={{ color: 'var(--text-muted)' }} />
                      <span>{client.email}</span>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <HiOutlinePhone style={{ color: 'var(--text-muted)' }} />
                      <span>{client.phone}</span>
                    </div>
                  </td>
                  <td style={{ maxWidth: '240px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <HiOutlineLocationMarker style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                      <span>{client.address}</span>
                    </div>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                      <button
                        className="btn btn-secondary btn-icon btn-sm"
                        onClick={() => handleOpenModal(client)}
                        title="Edit Client"
                      >
                        <HiOutlinePencil />
                      </button>
                      <button
                        className="btn btn-danger btn-icon btn-sm"
                        onClick={() => handleDelete(client._id)}
                        title="Delete Client"
                      >
                        <HiOutlineTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* CRUD Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>{editingClient ? 'Edit Client Profile' : 'Onboard New Client'}</h3>
              <button className="modal-close" onClick={handleCloseModal}>
                <HiOutlineX />
              </button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="modal-body">
                {/* Company Name */}
                <div className="form-group">
                  <label className="form-label">Company Name *</label>
                  <input
                    type="text"
                    className={`form-input ${errors.companyName ? 'error' : ''}`}
                    placeholder="e.g. Apex Global Logistics"
                    {...register('companyName', { required: 'Company name is required' })}
                  />
                  {errors.companyName && (
                    <span className="form-error">{errors.companyName.message}</span>
                  )}
                </div>

                {/* Contact Person */}
                <div className="form-group">
                  <label className="form-label">Contact Person / Agent *</label>
                  <input
                    type="text"
                    className={`form-input ${errors.contactPerson ? 'error' : ''}`}
                    placeholder="e.g. John Doe"
                    {...register('contactPerson', { required: 'Contact person is required' })}
                  />
                  {errors.contactPerson && (
                    <span className="form-error">{errors.contactPerson.message}</span>
                  )}
                </div>

                {/* Email & Phone */}
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Corporate Email *</label>
                    <input
                      type="email"
                      className={`form-input ${errors.email ? 'error' : ''}`}
                      placeholder="e.g. contact@apex.com"
                      {...register('email', {
                        required: 'Email is required',
                        pattern: {
                          value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                          message: 'Invalid email address'
                        }
                      })}
                    />
                    {errors.email && <span className="form-error">{errors.email.message}</span>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone Number *</label>
                    <input
                      type="text"
                      className={`form-input ${errors.phone ? 'error' : ''}`}
                      placeholder="e.g. +1 (555) 019-2834"
                      {...register('phone', { required: 'Phone number is required' })}
                    />
                    {errors.phone && <span className="form-error">{errors.phone.message}</span>}
                  </div>
                </div>

                {/* Address */}
                <div className="form-group">
                  <label className="form-label">Company Address *</label>
                  <textarea
                    className={`form-textarea ${errors.address ? 'error' : ''}`}
                    placeholder="Full headquarters or warehouse address..."
                    {...register('address', { required: 'Address is required' })}
                  />
                  {errors.address && <span className="form-error">{errors.address.message}</span>}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving...' : editingClient ? 'Save Profile' : 'Onboard Client'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientsPage;

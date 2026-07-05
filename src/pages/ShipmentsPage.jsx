import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import {
  getShipments,
  createShipment,
  updateShipment,
  deleteShipment,
  getClients
} from '../services/api';
import {
  HiOutlineSearch,
  HiOutlinePlus,
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineDocumentReport,
  HiOutlineX
} from 'react-icons/hi';
import { TbShip } from 'react-icons/tb';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const ShipmentsPage = () => {
  const { user } = useAuth();
  const [shipments, setShipments] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingShipment, setEditingShipment] = useState(null);

  const isEditor = user?.role === 'admin' || user?.role === 'freight_forwarder';

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm();

  useEffect(() => {
    fetchShipments();
    if (isEditor) {
      fetchClients();
    }
  }, [search, statusFilter, typeFilter]);

  const fetchShipments = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      if (typeFilter) params.shipmentType = typeFilter;
      const data = await getShipments(params);
      setShipments(data);
    } catch (error) {
      toast.error(error.message || 'Failed to load shipments.');
    } finally {
      setLoading(false);
    }
  };

  const fetchClients = async () => {
    try {
      const data = await getClients();
      setClients(data);
    } catch (error) {
      toast.error('Failed to load client list.');
    }
  };

  const handleOpenModal = (shipment = null) => {
    if (shipment) {
      setEditingShipment(shipment);
      setValue('client', shipment.client?._id);
      setValue('shipmentType', shipment.shipmentType);
      setValue('originCountry', shipment.originCountry);
      setValue('destinationCountry', shipment.destinationCountry);
      setValue('shipmentDate', format(new Date(shipment.shipmentDate), 'yyyy-MM-dd'));
      setValue('status', shipment.status);
      setValue('description', shipment.description || '');
    } else {
      setEditingShipment(null);
      reset({
        client: '',
        shipmentType: 'import',
        originCountry: '',
        destinationCountry: '',
        shipmentDate: format(new Date(), 'yyyy-MM-dd'),
        status: 'pending',
        description: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingShipment(null);
  };

  const onSubmit = async (formData) => {
    try {
      if (editingShipment) {
        await updateShipment(editingShipment._id, formData);
        toast.success('Shipment updated successfully.');
      } else {
        await createShipment(formData);
        toast.success('Shipment registered successfully.');
      }
      fetchShipments();
      handleCloseModal();
    } catch (error) {
      toast.error(error.message || 'Action failed.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this shipment?')) return;
    try {
      await deleteShipment(id);
      toast.success('Shipment deleted successfully.');
      fetchShipments();
    } catch (error) {
      toast.error(error.message || 'Failed to delete shipment.');
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1>Shipments Management</h1>
          <p>Register, monitor, and update global shipments and customs status</p>
        </div>
        {isEditor && (
          <button className="btn btn-primary" onClick={() => handleOpenModal()}>
            <HiOutlinePlus /> Create Shipment
          </button>
        )}
      </div>

      {/* Table Filters & Search */}
      <div className="table-container">
        <div className="table-header">
          <h3>Active Shipments ({shipments.length})</h3>
          <div className="table-filters">
            <div className="table-search">
              <HiOutlineSearch className="table-search-icon" />
              <input
                type="text"
                placeholder="Search by ID, Origin, Destination..."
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
              <option value="pending">Pending</option>
              <option value="in_transit">In Transit</option>
              <option value="customs_clearance">Customs Clearance</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <select
              className="filter-select"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="">All Types</option>
              <option value="import">Import</option>
              <option value="export">Export</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="loading-spinner">
            <div className="spinner"></div>
          </div>
        ) : shipments.length === 0 ? (
          <div className="empty-state">
            <TbShip className="empty-state-icon" />
            <h4>No shipments found</h4>
            <p>Try resetting the search terms or create a new shipment</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Shipment ID</th>
                <th>Client</th>
                <th>Type</th>
                <th>Origin</th>
                <th>Destination</th>
                <th>Shipment Date</th>
                <th>Status</th>
                {isEditor && <th style={{ textAlign: 'right' }}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {shipments.map((shipment) => (
                <tr key={shipment._id}>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    {shipment.shipmentId}
                  </td>
                  <td>{shipment.client?.companyName || 'N/A'}</td>
                  <td>
                    <span className={`badge badge-${shipment.shipmentType}`}>
                      {shipment.shipmentType}
                    </span>
                  </td>
                  <td>{shipment.originCountry}</td>
                  <td>{shipment.destinationCountry}</td>
                  <td>{format(new Date(shipment.shipmentDate), 'dd MMM yyyy')}</td>
                  <td>
                    <span className={`badge badge-${shipment.status}`}>
                      <span className="badge-dot"></span>
                      {shipment.status?.replace('_', ' ')}
                    </span>
                  </td>
                  {isEditor && (
                    <td style={{ textAlign: 'right' }}>
                      <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                        <button
                          className="btn btn-secondary btn-icon btn-sm"
                          onClick={() => handleOpenModal(shipment)}
                          title="Edit Shipment"
                        >
                          <HiOutlinePencil />
                        </button>
                        <button
                          className="btn btn-danger btn-icon btn-sm"
                          onClick={() => handleDelete(shipment._id)}
                          title="Delete Shipment"
                        >
                          <HiOutlineTrash />
                        </button>
                      </div>
                    </td>
                  )}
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
              <h3>{editingShipment ? 'Edit Shipment Details' : 'Create New Shipment'}</h3>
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
                    {...register('client', { required: 'Client is required' })}
                  >
                    <option value="">Select an onboarded company</option>
                    {clients.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.companyName} ({c.contactPerson})
                      </option>
                    ))}
                  </select>
                  {errors.client && <span className="form-error">{errors.client.message}</span>}
                </div>

                {/* Shipment Type & Status */}
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Shipment Type *</label>
                    <select
                      className="form-select"
                      {...register('shipmentType', { required: true })}
                    >
                      <option value="import">Import</option>
                      <option value="export">Export</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Current Status *</label>
                    <select
                      className="form-select"
                      {...register('status', { required: true })}
                    >
                      <option value="pending">Pending</option>
                      <option value="in_transit">In Transit</option>
                      <option value="customs_clearance">Customs Clearance</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                {/* Origin & Destination */}
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Origin Country *</label>
                    <input
                      type="text"
                      className={`form-input ${errors.originCountry ? 'error' : ''}`}
                      placeholder="e.g. United States"
                      {...register('originCountry', { required: 'Origin country is required' })}
                    />
                    {errors.originCountry && (
                      <span className="form-error">{errors.originCountry.message}</span>
                    )}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Destination Country *</label>
                    <input
                      type="text"
                      className={`form-input ${errors.destinationCountry ? 'error' : ''}`}
                      placeholder="e.g. India"
                      {...register('destinationCountry', { required: 'Destination country is required' })}
                    />
                    {errors.destinationCountry && (
                      <span className="form-error">{errors.destinationCountry.message}</span>
                    )}
                  </div>
                </div>

                {/* Shipment Date */}
                <div className="form-group">
                  <label className="form-label">Shipment Date *</label>
                  <input
                    type="date"
                    className={`form-input ${errors.shipmentDate ? 'error' : ''}`}
                    {...register('shipmentDate', { required: 'Shipment date is required' })}
                  />
                  {errors.shipmentDate && (
                    <span className="form-error">{errors.shipmentDate.message}</span>
                  )}
                </div>

                {/* Description */}
                <div className="form-group">
                  <label className="form-label">Cargo Description</label>
                  <textarea
                    className="form-textarea"
                    placeholder="Provide details about weight, volume, container details..."
                    {...register('description')}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving...' : editingShipment ? 'Save Changes' : 'Create Shipment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShipmentsPage;

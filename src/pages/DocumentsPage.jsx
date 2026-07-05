import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import {
  getDocuments,
  uploadDocument,
  deleteDocument,
  downloadDocument,
  getShipments
} from '../services/api';
import {
  generateBillOfLading,
  generatePackingList,
  generateCertificateOfOrigin,
  generateCommercialInvoice
} from '../utils/pdfGenerator';
import {
  HiOutlineSearch,
  HiOutlineCloudUpload,
  HiOutlineDownload,
  HiOutlineTrash,
  HiOutlinePlus,
  HiOutlineDocumentText,
  HiOutlineX
} from 'react-icons/hi';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const DocumentsPage = () => {
  const { user } = useAuth();
  const isEditor = user?.role === 'admin' || user?.role === 'freight_forwarder';

  const [documents, setDocuments] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  // Modals
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isGenerateOpen, setIsGenerateOpen] = useState(false);

  // Forms
  const {
    register: registerUpload,
    handleSubmit: handleUploadSubmit,
    reset: resetUpload,
    formState: { errors: uploadErrors, isSubmitting: isUploading }
  } = useForm();

  const {
    register: registerGen,
    handleSubmit: handleGenSubmit,
    reset: resetGen,
    formState: { errors: genErrors, isSubmitting: isGenerating }
  } = useForm();

  useEffect(() => {
    fetchDocuments();
    fetchShipments();
  }, [search, typeFilter]);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (typeFilter) params.documentType = typeFilter;
      const data = await getDocuments(params);
      setDocuments(data);
    } catch (error) {
      toast.error('Failed to load documents.');
    } finally {
      setLoading(false);
    }
  };

  const fetchShipments = async () => {
    try {
      const data = await getShipments();
      setShipments(data);
    } catch (error) {
      toast.error('Failed to load shipment records.');
    }
  };

  const onUpload = async (data) => {
    try {
      const formData = new FormData();
      formData.append('shipmentId', data.shipmentId);
      formData.append('documentType', data.documentType);
      formData.append('file', data.file[0]);

      await uploadDocument(formData);
      toast.success('Document uploaded successfully.');
      fetchDocuments();
      setIsUploadOpen(false);
      resetUpload();
    } catch (error) {
      toast.error(error.message || 'Failed to upload document.');
    }
  };

  const onGenerate = (data) => {
    try {
      const selectedShipment = shipments.find((s) => s._id === data.shipmentId);
      if (!selectedShipment) {
        toast.error('Selected shipment not found.');
        return;
      }
      const client = selectedShipment.client;

      switch (data.documentType) {
        case 'bill_of_lading':
          generateBillOfLading(selectedShipment, client);
          break;
        case 'packing_list':
          generatePackingList(selectedShipment, client);
          break;
        case 'certificate_of_origin':
          generateCertificateOfOrigin(selectedShipment, client);
          break;
        case 'commercial_invoice':
          generateCommercialInvoice(selectedShipment, client);
          break;
        default:
          toast.error('Invalid document type.');
          return;
      }

      toast.success('PDF document generated & downloaded.');
      setIsGenerateOpen(false);
      resetGen();
    } catch (error) {
      toast.error('Failed to generate PDF document.');
    }
  };

  const handleDownload = async (docId, fileName) => {
    try {
      toast.loading('Downloading file...', { id: 'download' });
      await downloadDocument(docId, fileName);
      toast.success('Download completed.', { id: 'download' });
    } catch (error) {
      toast.error('Failed to download file.', { id: 'download' });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this document permanently?')) return;
    try {
      await deleteDocument(id);
      toast.success('Document deleted successfully.');
      fetchDocuments();
    } catch (error) {
      toast.error('Failed to delete document.');
    }
  };

  const formatBytes = (bytes, decimals = 2) => {
    if (!bytes) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1>Customs Documents</h1>
          <p>Generate compliant PDF templates or upload signed customs certifications</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn btn-secondary" onClick={() => setIsGenerateOpen(true)}>
            <HiOutlinePlus /> Generate PDF Template
          </button>
          {isEditor && (
            <button className="btn btn-primary" onClick={() => setIsUploadOpen(true)}>
              <HiOutlineCloudUpload /> Upload Customs Doc
            </button>
          )}
        </div>
      </div>

      {/* Search & Filters */}
      <div className="table-container">
        <div className="table-header">
          <h3>Documents List ({documents.length})</h3>
          <div className="table-filters">
            <div className="table-search">
              <HiOutlineSearch className="table-search-icon" />
              <input
                type="text"
                placeholder="Search by file name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="filter-select"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="">All Categories</option>
              <option value="bill_of_lading">Bill of Lading</option>
              <option value="packing_list">Packing List</option>
              <option value="certificate_of_origin">Certificate of Origin</option>
              <option value="commercial_invoice">Commercial Invoice</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="loading-spinner">
            <div className="spinner"></div>
          </div>
        ) : documents.length === 0 ? (
          <div className="empty-state">
            <HiOutlineDocumentText className="empty-state-icon" />
            <h4>No documents registered</h4>
            <p>Upload a custom file or generate standard PDFs using shipment data</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>File Name</th>
                <th>Category</th>
                <th>Shipment Reference</th>
                <th>File Size</th>
                <th>Upload Date</th>
                <th>Uploaded By</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {documents.map((doc) => (
                <tr key={doc._id}>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    {doc.fileName}
                  </td>
                  <td>
                    <span style={{ textTransform: 'capitalize' }}>
                      {doc.documentType?.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td style={{ fontWeight: 500 }}>
                    {doc.shipment?.shipmentId || 'N/A'}
                  </td>
                  <td>{formatBytes(doc.fileSize)}</td>
                  <td>{format(new Date(doc.uploadDate), 'dd MMM yyyy')}</td>
                  <td>{doc.uploadedBy?.name || 'System'}</td>
                  <td style={{ textAlign: 'right' }}>
                    <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                      <button
                        className="btn btn-success btn-icon btn-sm"
                        onClick={() => handleDownload(doc._id, doc.fileName)}
                        title="Download Document"
                      >
                        <HiOutlineDownload />
                      </button>
                      {isEditor && (
                        <button
                          className="btn btn-danger btn-icon btn-sm"
                          onClick={() => handleDelete(doc._id)}
                          title="Delete Document"
                        >
                          <HiOutlineTrash />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Upload Modal */}
      {isUploadOpen && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Upload Customs Document</h3>
              <button className="modal-close" onClick={() => setIsUploadOpen(false)}>
                <HiOutlineX />
              </button>
            </div>
            <form onSubmit={handleUploadSubmit(onUpload)}>
              <div className="modal-body">
                {/* Associated Shipment */}
                <div className="form-group">
                  <label className="form-label">Associate with Shipment *</label>
                  <select
                    className={`form-select ${uploadErrors.shipmentId ? 'error' : ''}`}
                    {...registerUpload('shipmentId', { required: 'Shipment assignment is required' })}
                  >
                    <option value="">Select shipment ref</option>
                    {shipments.map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.shipmentId} ({s.client?.companyName})
                      </option>
                    ))}
                  </select>
                  {uploadErrors.shipmentId && (
                    <span className="form-error">{uploadErrors.shipmentId.message}</span>
                  )}
                </div>

                {/* Document Category */}
                <div className="form-group">
                  <label className="form-label">Document Category *</label>
                  <select
                    className="form-select"
                    {...registerUpload('documentType', { required: true })}
                  >
                    <option value="bill_of_lading">Bill of Lading</option>
                    <option value="packing_list">Packing List</option>
                    <option value="certificate_of_origin">Certificate of Origin</option>
                    <option value="commercial_invoice">Commercial Invoice</option>
                  </select>
                </div>

                {/* File Upload Input */}
                <div className="form-group">
                  <label className="form-label">Select File *</label>
                  <input
                    type="file"
                    className={`form-input ${uploadErrors.file ? 'error' : ''}`}
                    {...registerUpload('file', { required: 'Please select a file to upload' })}
                  />
                  {uploadErrors.file && (
                    <span className="form-error">{uploadErrors.file.message}</span>
                  )}
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px', display: 'block' }}>
                    Accepted formats: PDF, DOC, DOCX, JPG, PNG, XLSX (Max 10MB)
                  </span>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsUploadOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={isUploading}>
                  {isUploading ? 'Uploading...' : 'Upload File'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Generate PDF Modal */}
      {isGenerateOpen && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Generate Customs Document PDF</h3>
              <button className="modal-close" onClick={() => setIsGenerateOpen(false)}>
                <HiOutlineX />
              </button>
            </div>
            <form onSubmit={handleGenSubmit(onGenerate)}>
              <div className="modal-body">
                {/* Associated Shipment */}
                <div className="form-group">
                  <label className="form-label">Shipment Target *</label>
                  <select
                    className={`form-select ${genErrors.shipmentId ? 'error' : ''}`}
                    {...registerGen('shipmentId', { required: 'Shipment target is required' })}
                  >
                    <option value="">Select target shipment</option>
                    {shipments.map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.shipmentId} ({s.client?.companyName} to {s.destinationCountry})
                      </option>
                    ))}
                  </select>
                  {genErrors.shipmentId && (
                    <span className="form-error">{genErrors.shipmentId.message}</span>
                  )}
                </div>

                {/* PDF Category */}
                <div className="form-group">
                  <label className="form-label">Customs Template Type *</label>
                  <select
                    className="form-select"
                    {...registerGen('documentType', { required: true })}
                  >
                    <option value="bill_of_lading">Bill of Lading</option>
                    <option value="packing_list">Packing List</option>
                    <option value="certificate_of_origin">Certificate of Origin</option>
                    <option value="commercial_invoice">Commercial Invoice</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsGenerateOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={isGenerating}>
                  {isGenerating ? 'Generating...' : 'Generate & Download'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentsPage;

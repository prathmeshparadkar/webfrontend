const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` })
  };
};

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    ...(token && { Authorization: `Bearer ${token}` })
  };
};

const handleResponse = async (res) => {
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
};

// ---- Shipments ----
export const getShipments = async (params = {}) => {
  const query = new URLSearchParams(params).toString();
  const res = await fetch(`${API_BASE}/shipments?${query}`, { headers: getHeaders() });
  return handleResponse(res);
};

export const getShipment = async (id) => {
  const res = await fetch(`${API_BASE}/shipments/${id}`, { headers: getHeaders() });
  return handleResponse(res);
};

export const createShipment = async (data) => {
  const res = await fetch(`${API_BASE}/shipments`, {
    method: 'POST', headers: getHeaders(), body: JSON.stringify(data)
  });
  return handleResponse(res);
};

export const updateShipment = async (id, data) => {
  const res = await fetch(`${API_BASE}/shipments/${id}`, {
    method: 'PUT', headers: getHeaders(), body: JSON.stringify(data)
  });
  return handleResponse(res);
};

export const deleteShipment = async (id) => {
  const res = await fetch(`${API_BASE}/shipments/${id}`, {
    method: 'DELETE', headers: getHeaders()
  });
  return handleResponse(res);
};

// ---- Clients ----
export const getClients = async (params = {}) => {
  const query = new URLSearchParams(params).toString();
  const res = await fetch(`${API_BASE}/clients?${query}`, { headers: getHeaders() });
  return handleResponse(res);
};

export const createClient = async (data) => {
  const res = await fetch(`${API_BASE}/clients`, {
    method: 'POST', headers: getHeaders(), body: JSON.stringify(data)
  });
  return handleResponse(res);
};

export const updateClient = async (id, data) => {
  const res = await fetch(`${API_BASE}/clients/${id}`, {
    method: 'PUT', headers: getHeaders(), body: JSON.stringify(data)
  });
  return handleResponse(res);
};

export const deleteClient = async (id) => {
  const res = await fetch(`${API_BASE}/clients/${id}`, {
    method: 'DELETE', headers: getHeaders()
  });
  return handleResponse(res);
};

// ---- Documents ----
export const getDocuments = async (params = {}) => {
  const query = new URLSearchParams(params).toString();
  const res = await fetch(`${API_BASE}/documents?${query}`, { headers: getHeaders() });
  return handleResponse(res);
};

export const uploadDocument = async (formData) => {
  const res = await fetch(`${API_BASE}/documents/upload`, {
    method: 'POST', headers: getAuthHeaders(), body: formData
  });
  return handleResponse(res);
};

export const downloadDocument = async (id, fileName) => {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_BASE}/documents/${id}/download`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) throw new Error('Download failed');
  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
};

export const deleteDocument = async (id) => {
  const res = await fetch(`${API_BASE}/documents/${id}`, {
    method: 'DELETE', headers: getHeaders()
  });
  return handleResponse(res);
};

// ---- Compliance ----
export const getCertificates = async (params = {}) => {
  const query = new URLSearchParams(params).toString();
  const res = await fetch(`${API_BASE}/compliance?${query}`, { headers: getHeaders() });
  return handleResponse(res);
};

export const getExpiringCertificates = async () => {
  const res = await fetch(`${API_BASE}/compliance/expiring`, { headers: getHeaders() });
  return handleResponse(res);
};

export const createCertificate = async (data) => {
  const res = await fetch(`${API_BASE}/compliance`, {
    method: 'POST', headers: getHeaders(), body: JSON.stringify(data)
  });
  return handleResponse(res);
};

export const updateCertificate = async (id, data) => {
  const res = await fetch(`${API_BASE}/compliance/${id}`, {
    method: 'PUT', headers: getHeaders(), body: JSON.stringify(data)
  });
  return handleResponse(res);
};

export const deleteCertificate = async (id) => {
  const res = await fetch(`${API_BASE}/compliance/${id}`, {
    method: 'DELETE', headers: getHeaders()
  });
  return handleResponse(res);
};

// ---- Dashboard ----
export const getDashboardStats = async () => {
  const res = await fetch(`${API_BASE}/dashboard`, { headers: getHeaders() });
  return handleResponse(res);
};

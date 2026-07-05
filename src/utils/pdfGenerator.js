import { jsPDF } from 'jspdf';
import { format } from 'date-fns';

const addHeader = (doc, title) => {
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 40, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text(title, 105, 18, { align: 'center' });
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Import/Export Customs Documentation Portal', 105, 28, { align: 'center' });
  doc.text(`Generated: ${format(new Date(), 'dd MMM yyyy, HH:mm')}`, 105, 34, { align: 'center' });
  doc.setTextColor(0, 0, 0);
};

const addFooter = (doc, pageNum) => {
  doc.setFontSize(8);
  doc.setTextColor(120, 120, 120);
  doc.text(`Page ${pageNum}`, 105, 290, { align: 'center' });
  doc.text('Customs Documentation Portal - Confidential', 15, 290);
};

const addField = (doc, label, value, x, y) => {
  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  doc.text(label, x, y);
  doc.setFontSize(11);
  doc.setTextColor(30, 30, 30);
  doc.setFont('helvetica', 'bold');
  doc.text(String(value || 'N/A'), x, y + 6);
  doc.setFont('helvetica', 'normal');
};

const addSectionTitle = (doc, title, y) => {
  doc.setFillColor(240, 245, 255);
  doc.rect(15, y - 5, 180, 10, 'F');
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 60, 120);
  doc.text(title, 20, y + 2);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0, 0, 0);
  return y + 15;
};

// ========== BILL OF LADING ==========
export const generateBillOfLading = (shipment, client) => {
  const doc = new jsPDF();
  addHeader(doc, 'BILL OF LADING');

  let y = 55;
  y = addSectionTitle(doc, 'Shipment Information', y);
  addField(doc, 'Bill of Lading No.', shipment.shipmentId, 20, y);
  addField(doc, 'Date', format(new Date(shipment.shipmentDate), 'dd MMM yyyy'), 110, y);
  y += 18;
  addField(doc, 'Shipment Type', shipment.shipmentType?.toUpperCase(), 20, y);
  addField(doc, 'Status', shipment.status?.replace('_', ' ').toUpperCase(), 110, y);
  y += 25;

  y = addSectionTitle(doc, 'Shipper / Consignee Details', y);
  addField(doc, 'Company', client?.companyName, 20, y);
  addField(doc, 'Contact Person', client?.contactPerson, 110, y);
  y += 18;
  addField(doc, 'Email', client?.email, 20, y);
  addField(doc, 'Phone', client?.phone, 110, y);
  y += 18;
  addField(doc, 'Address', client?.address, 20, y);
  y += 25;

  y = addSectionTitle(doc, 'Route Information', y);
  addField(doc, 'Port of Loading / Origin', shipment.originCountry, 20, y);
  addField(doc, 'Port of Discharge / Destination', shipment.destinationCountry, 110, y);
  y += 18;
  addField(doc, 'Description of Goods', shipment.description || 'As per commercial invoice', 20, y);
  y += 30;

  doc.setDrawColor(200, 200, 200);
  doc.line(15, y, 195, y);
  y += 10;
  doc.setFontSize(9);
  doc.setTextColor(80, 80, 80);
  doc.text('This is a computer-generated document and does not require a physical signature.', 105, y, { align: 'center' });

  addFooter(doc, 1);
  doc.save(`BillOfLading_${shipment.shipmentId}.pdf`);
};

// ========== PACKING LIST ==========
export const generatePackingList = (shipment, client) => {
  const doc = new jsPDF();
  addHeader(doc, 'PACKING LIST');

  let y = 55;
  y = addSectionTitle(doc, 'Shipment Details', y);
  addField(doc, 'Packing List No.', `PL-${shipment.shipmentId}`, 20, y);
  addField(doc, 'Date', format(new Date(shipment.shipmentDate), 'dd MMM yyyy'), 110, y);
  y += 18;
  addField(doc, 'Type', shipment.shipmentType?.toUpperCase(), 20, y);
  addField(doc, 'Reference', shipment.shipmentId, 110, y);
  y += 25;

  y = addSectionTitle(doc, 'Consignee', y);
  addField(doc, 'Company', client?.companyName, 20, y);
  addField(doc, 'Contact', client?.contactPerson, 110, y);
  y += 18;
  addField(doc, 'Address', client?.address, 20, y);
  y += 25;

  y = addSectionTitle(doc, 'Package Details', y);
  // Table header
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setFillColor(230, 235, 245);
  doc.rect(20, y - 4, 170, 10, 'F');
  doc.text('No.', 25, y + 2);
  doc.text('Description', 45, y + 2);
  doc.text('Quantity', 110, y + 2);
  doc.text('Weight (kg)', 140, y + 2);
  doc.text('Dimensions', 170, y + 2);
  doc.setFont('helvetica', 'normal');
  y += 12;
  doc.text('1', 25, y);
  doc.text(shipment.description || 'General Cargo', 45, y);
  doc.text('As specified', 110, y);
  doc.text('As specified', 140, y);
  doc.text('As specified', 170, y);
  y += 20;

  y = addSectionTitle(doc, 'Route', y);
  addField(doc, 'Origin', shipment.originCountry, 20, y);
  addField(doc, 'Destination', shipment.destinationCountry, 110, y);

  addFooter(doc, 1);
  doc.save(`PackingList_${shipment.shipmentId}.pdf`);
};

// ========== CERTIFICATE OF ORIGIN ==========
export const generateCertificateOfOrigin = (shipment, client) => {
  const doc = new jsPDF();
  addHeader(doc, 'CERTIFICATE OF ORIGIN');

  let y = 55;
  y = addSectionTitle(doc, 'Certificate Details', y);
  addField(doc, 'Certificate No.', `COO-${shipment.shipmentId}`, 20, y);
  addField(doc, 'Date of Issue', format(new Date(), 'dd MMM yyyy'), 110, y);
  y += 25;

  y = addSectionTitle(doc, 'Exporter Information', y);
  addField(doc, 'Company', client?.companyName, 20, y);
  addField(doc, 'Contact Person', client?.contactPerson, 110, y);
  y += 18;
  addField(doc, 'Address', client?.address, 20, y);
  addField(doc, 'Email', client?.email, 110, y);
  y += 25;

  y = addSectionTitle(doc, 'Origin Information', y);
  addField(doc, 'Country of Origin', shipment.originCountry, 20, y);
  addField(doc, 'Country of Destination', shipment.destinationCountry, 110, y);
  y += 18;
  addField(doc, 'Means of Transport', shipment.shipmentType === 'import' ? 'Sea/Air Freight' : 'Sea/Air Freight', 20, y);
  y += 25;

  y = addSectionTitle(doc, 'Goods Description', y);
  addField(doc, 'Description', shipment.description || 'As per commercial invoice', 20, y);
  addField(doc, 'Shipment Reference', shipment.shipmentId, 110, y);
  y += 30;

  doc.setDrawColor(200, 200, 200);
  doc.line(15, y, 195, y);
  y += 15;
  doc.setFontSize(9);
  doc.setTextColor(80, 80, 80);
  doc.text('We hereby certify that the goods described above originate from the country indicated.', 105, y, { align: 'center' });

  addFooter(doc, 1);
  doc.save(`CertificateOfOrigin_${shipment.shipmentId}.pdf`);
};

// ========== COMMERCIAL INVOICE ==========
export const generateCommercialInvoice = (shipment, client) => {
  const doc = new jsPDF();
  addHeader(doc, 'COMMERCIAL INVOICE');

  let y = 55;
  y = addSectionTitle(doc, 'Invoice Details', y);
  addField(doc, 'Invoice No.', `INV-${shipment.shipmentId}`, 20, y);
  addField(doc, 'Invoice Date', format(new Date(), 'dd MMM yyyy'), 110, y);
  y += 18;
  addField(doc, 'Shipment Reference', shipment.shipmentId, 20, y);
  addField(doc, 'Shipment Date', format(new Date(shipment.shipmentDate), 'dd MMM yyyy'), 110, y);
  y += 25;

  y = addSectionTitle(doc, 'Bill To', y);
  addField(doc, 'Company', client?.companyName, 20, y);
  addField(doc, 'Contact', client?.contactPerson, 110, y);
  y += 18;
  addField(doc, 'Email', client?.email, 20, y);
  addField(doc, 'Phone', client?.phone, 110, y);
  y += 18;
  addField(doc, 'Address', client?.address, 20, y);
  y += 25;

  y = addSectionTitle(doc, 'Shipment Summary', y);
  // Table
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setFillColor(230, 235, 245);
  doc.rect(20, y - 4, 170, 10, 'F');
  doc.text('Description', 25, y + 2);
  doc.text('Origin', 90, y + 2);
  doc.text('Destination', 130, y + 2);
  doc.text('Type', 170, y + 2);
  doc.setFont('helvetica', 'normal');
  y += 12;
  doc.text(shipment.description || 'Customs freight services', 25, y);
  doc.text(shipment.originCountry, 90, y);
  doc.text(shipment.destinationCountry, 130, y);
  doc.text(shipment.shipmentType?.toUpperCase(), 170, y);
  y += 20;

  doc.setDrawColor(200, 200, 200);
  doc.line(15, y, 195, y);
  y += 10;
  doc.setFontSize(9);
  doc.text('Payment Terms: As per agreement', 20, y);
  y += 8;
  doc.text('This invoice is computer-generated and valid without signature.', 20, y);

  addFooter(doc, 1);
  doc.save(`CommercialInvoice_${shipment.shipmentId}.pdf`);
};

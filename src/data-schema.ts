/**
 * TopZero Sourcing Platform - Firestore Data Schema
 * 
 * This file serves as the definitive schema document for all Firestore 
 * collections and subcollections used in the platform.
 */

// ==========================================
// 1. BUYERS COLLECTION ('buyers')
// ==========================================
export interface BuyerDocument {
  id: string; // Document ID
  companyName: string;
  legalName: string;
  registrationNumber: string;
  yearEstablished: number;
  website: string;
  industry: string;
  employeeCount: number;
  annualRevenue: string; // E.g., "$1M - $5M"
  status: 'Active' | 'Inactive' | 'New' | 'VIP' | 'Blacklisted';
  createdAt: string; // ISO Timestamp
  updatedAt: string; // ISO Timestamp
  rating: number; // 1-5 Stars

  // Contact details
  contactPerson: string;
  jobTitle: string;
  email: string;
  phone: string;
  whatsApp?: string;
  weChat?: string;
  linkedIn?: string;
  officeAddress: string;
  billingAddress: string;

  // Sourcing Interests
  productsInterested: string[]; // Category names or specific terms
  preferredShippingTerms: string[]; // FOB, CIF, EXW, etc.
  preferredPaymentTerms: string[]; // L/C, T/T, Net 30, etc.
  targetMarkets: string[];
  buyingFrequency: string; // E.g., "Monthly", "Quarterly", "Annually"
}

// Subcollection: 'buyers/{buyerId}/notes'
export interface BuyerNote {
  id: string;
  content: string;
  author: string;
  createdAt: string;
}

// Subcollection: 'buyers/{buyerId}/documents'
export interface BuyerDocumentFile {
  id: string;
  name: string;
  url: string;
  size: string;
  type: string;
  category: 'Contract' | 'PO' | 'NDA' | 'Other';
  uploadedAt: string;
  uploadedBy: string;
}

// Subcollection: 'buyers/{buyerId}/communications'
export interface BuyerCommunication {
  id: string;
  type: 'Email' | 'Call' | 'Meeting' | 'Note';
  subject: string;
  summary: string;
  dateTime: string;
  participants: string[];
  loggedBy: string;
}

// Subcollection: 'buyers/{buyerId}/quotes'
export interface BuyerQuote {
  id: string;
  rfqTitle: string;
  quantity: number;
  targetPrice: number;
  fobPort: string;
  status: 'Draft' | 'Sent' | 'Accepted' | 'Rejected' | 'Expired';
  createdAt: string;
  validUntil: string;
}

// Subcollection: 'buyers/{buyerId}/deals'
export interface BuyerDeal {
  id: string;
  title: string;
  value: number;
  stage: 'Initiation' | 'Negotiation' | 'Escrow Confirmed' | 'Tooling Active' | 'Production' | 'Port Transit' | 'Fulfillment';
  status: 'Active' | 'Delayed' | 'Completed' | 'Cancelled';
  startDate: string;
  targetFulfillmentDate: string;
}


// ==========================================
// 2. SUPPLIERS COLLECTION ('supplier_applications' / 'suppliers')
// ==========================================
// Note: Registered suppliers go into 'supplier_applications' collection.
export interface SupplierDocument {
  id: string;
  companyName: string;
  companyType: 'Manufacturer' | 'Wholesaler' | 'Agent';
  countryOfRegistration: string;
  cityState: string;
  mainProducts: string;
  productCategories: string[];
  email: string;
  phone: string;
  website?: string;
  officeAddress?: string;
  
  // Admin & Sourcing Fields
  status: 'Pending' | 'Approved' | 'Rejected' | 'Verified';
  rating: number; // 1-5 Stars
  isFavorite: boolean;
  assignedManager: string; // Name of Sourcing Manager
  tags: string[];

  // Performance Metrics
  onTimeDeliveryPct: number; // 0-100
  qualityScore: number; // 0-100
  responseTimeHours: number;

  // Sub-Products & Capabilities
  productionCapacity: string;
  samplePolicy: string;
  moq: number;
  priceRange: string;

  // Trade Details
  paymentTermsAccepted: string[];
  shippingTermsOffered: string[];
  nearestPort: string;
  exportMarkets: string[];
  languagesSpoken: string[];

  createdAt: string;
  submittedAt?: string;
  updatedAt: string;
}

// Subcollection: 'suppliers/{supplierId}/notes'
export interface SupplierNote {
  id: string;
  content: string;
  author: string;
  createdAt: string;
}

// Subcollection: 'suppliers/{supplierId}/documents'
export interface SupplierDocumentFile {
  id: string;
  name: string;
  url: string;
  size: string;
  type: string;
  category: 'Business License' | 'Factory Photos' | 'Certifications' | 'Contract' | 'Other';
  uploadedAt: string;
  uploadedBy: string;
}

// Subcollection: 'suppliers/{supplierId}/certifications'
export interface SupplierCertification {
  id: string;
  name: string; // ISO 9001, CE, RoHS, FDA, etc.
  issuer: string;
  expiryDate: string;
  verificationStatus: 'Verified' | 'Pending' | 'Rejected';
  verifiedAt?: string;
  verifiedBy?: string;
}

// Subcollection: 'suppliers/{supplierId}/communications'
export interface SupplierCommunication {
  id: string;
  type: 'Email' | 'Call' | 'Meeting' | 'Inspection';
  subject: string;
  summary: string;
  dateTime: string;
  loggedBy: string;
}

// Subcollection: 'suppliers/{supplierId}/price_history'
export interface SupplierPriceHistory {
  id: string;
  productName: string;
  priceUSD: number;
  unit: string;
  effectiveDate: string;
}

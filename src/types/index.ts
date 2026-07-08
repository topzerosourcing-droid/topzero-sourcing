/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'buyer' | 'supplier' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  companyName: string;
  role: UserRole;
  createdAt: string;
}

export interface RFQ {
  id: string;
  title: string;
  category: string;
  description: string;
  quantity: number;
  unit: string;
  targetPrice: number;
  deliveryDate: string;
  complianceRequirements: string[];
  status: 'pending' | 'active' | 'closed';
  createdAt: string;
  createdBy: string;
  companyName: string;
  aiAnalysis?: RFQAiAnalysis;
}

export interface RFQAiAnalysis {
  riskScore: 'low' | 'medium' | 'high';
  riskExplanation: string;
  complianceChecklist: { requirement: string; passed: boolean; note: string }[];
  sourcingTips: string[];
}

export interface Supplier {
  id: string;
  name: string;
  country: string;
  rating: number;
  verified: boolean;
  categories: string[];
  capacityPerMonth: string;
  minOrderQuantity: number;
  leadTimeDays: number;
}

export interface Quote {
  id: string;
  rfqId: string;
  supplierId: string;
  supplierName: string;
  pricePerUnit: number;
  shippingCost: number;
  leadTimeDays: number;
  paymentTerms: string;
  specificationsMatched: boolean;
  status: 'pending' | 'accepted' | 'rejected';
  notes: string;
  createdAt: string;
}

export interface ComparisonResult {
  quoteId: string;
  score: number;
  advantages: string[];
  risks: string[];
  verdict: string;
}

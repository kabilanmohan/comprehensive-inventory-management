// ─── Enums ───
export type LeadStage =
  | 'NEW'
  | 'CONTACTED'
  | 'TEST_DRIVE'
  | 'NEGOTIATION'
  | 'WON'
  | 'LOST';

export type QuotationStatus = 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED';

export type BookingStatus = 'ACTIVE' | 'CANCELLED' | 'DELIVERED';

// ─── Customer DTOs ───
export interface CustomerDto {
  id: number;
  name: string;
  mobile: string;
  email: string;
  dob: string | null;
  occupation: string | null;
  branchId: number;
  branchName: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCustomerRequest {
  name: string;
  mobile: string;
  email: string;
  dob: string | null;
  occupation: string | null;
  branchId: number;
}

export interface UpdateCustomerRequest {
  name: string;
  email: string;
  dob: string | null;
  occupation: string | null;
}

// ─── Lead DTOs ───
export interface LeadDto {
  id: number;
  customerId: number;
  customerName: string;
  customerMobile: string;
  assignedToId: number;
  assignedToUsername: string;
  modelInterested: string;
  source: string;
  stage: LeadStage;
  lostReason: string | null;
  vehicleId: number | null;
  vehicleVin: string | null;
  branchId: number;
  branchName: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateLeadRequest {
  customerId: number;
  modelInterested: string;
  source: string;
}

export interface StageTransitionRequest {
  newStage: LeadStage;
  lostReason?: string;
}

// ─── Quotation DTOs ───
export interface QuotationDto {
  id: number;
  leadId: number;
  customerName: string;
  modelInterested: string;
  listPrice: number;
  discountAmount: number;
  discountPercent: number;
  finalPrice: number;
  status: QuotationStatus;
  validUntil: string;
  approvedById: number | null;
  approvedByUsername: string | null;
  approvalRemarks: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateQuotationRequest {
  leadId: number;
  listPrice: number;
  discountPercent: number;
  validUntil: string;
}

export interface QuotationDecisionRequest {
  decision: 'APPROVED' | 'REJECTED';
  remarks: string;
}

// ─── Booking DTOs ───
export interface BookingDto {
  id: number;
  leadId: number;
  customerName: string;
  vehicleId: number;
  vehicleVin: string;
  vehicleModel: string;
  tokenAmount: number;
  bookingDate: string;
  expectedDelivery: string;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBookingRequest {
  leadId: number;
  vehicleId: number;
  tokenAmount: number;
  expectedDelivery: string;
}

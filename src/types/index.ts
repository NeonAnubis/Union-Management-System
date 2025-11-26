// User Types
export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: UserRole;
  department: string;
  position: string;
  status: 'active' | 'inactive';
  avatar?: string;
  permissions: Permission[];
  lastLogin: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type UserRole = 'admin' | 'manager' | 'employee' | 'auditor' | 'viewer';

export interface Permission {
  module: PermissionModule;
  actions: PermissionAction[];
}

export type PermissionModule =
  | 'companies'
  | 'agreements'
  | 'forms'
  | 'scheduling'
  | 'authorizations'
  | 'financial'
  | 'payments'
  | 'visits'
  | 'users'
  | 'reports'
  | 'settings';

export type PermissionAction = 'view' | 'create' | 'edit' | 'delete' | 'export' | 'approve';

// Company Types
export interface Company {
  id: string;
  companyName: string;
  tradeName: string;
  cnpj: string;
  stateRegistration?: string;
  municipalRegistration?: string;
  address: Address;
  phone: string;
  email: string;
  website?: string;
  contactPerson: string;
  contactPhone: string;
  contactEmail: string;
  employees: number;
  sector: string;
  category: CompanyCategory;
  memberSince: Date;
  status: 'active' | 'inactive' | 'suspended';
  documents: Document[];
  createdAt: Date;
  updatedAt: Date;
}

export type CompanyCategory = 'small' | 'medium' | 'large' | 'micro';

export interface Address {
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
  zipCode: string;
}

export interface Document {
  id: string;
  name: string;
  type: string;
  url: string;
  uploadedAt: Date;
  uploadedBy: string;
}

// Agreement Types
export interface Agreement {
  id: string;
  number: string;
  title: string;
  type: AgreementType;
  category: string;
  effectiveDate: Date;
  expirationDate: Date;
  status: AgreementStatus;
  parties: string[];
  clauses: Clause[];
  attachments: Document[];
  signedBy: string;
  signedDate?: Date;
  renewalDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type AgreementType = 'collective' | 'individual' | 'addendum' | 'amendment';
export type AgreementStatus = 'draft' | 'active' | 'expired' | 'renewed' | 'cancelled';

export interface Clause {
  id: string;
  number: number;
  title: string;
  content: string;
}

// Form Types
export interface Form {
  id: string;
  title: string;
  type: FormType;
  description: string;
  fields: FormField[];
  baseFee: number;
  additionalFees: Fee[];
  status: 'active' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
}

export type FormType = 'registration' | 'update' | 'contribution' | 'service' | 'complaint' | 'other';

export interface FormField {
  id: string;
  name: string;
  label: string;
  type: 'text' | 'number' | 'email' | 'date' | 'select' | 'textarea' | 'checkbox' | 'file';
  required: boolean;
  options?: string[];
  validation?: string;
}

export interface Fee {
  id: string;
  name: string;
  amount: number;
  description?: string;
}

export interface FormSubmission {
  id: string;
  formId: string;
  companyId: string;
  data: Record<string, unknown>;
  totalFee: number;
  status: 'pending' | 'approved' | 'rejected' | 'changes_requested';
  submittedBy: string;
  submittedAt: Date;
  reviewedBy?: string;
  reviewedAt?: Date;
  notes?: string;
}

// Scheduling Types
export interface Schedule {
  id: string;
  serviceType: ServiceType;
  companyId: string;
  companyName: string;
  requestedBy: string;
  assignedTo: string;
  scheduledDate: Date;
  scheduledTime: string;
  duration: number; // in minutes
  location: string;
  status: ScheduleStatus;
  notes?: string;
  reminder?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type ServiceType = 'consultation' | 'audit' | 'training' | 'mediation' | 'inspection' | 'meeting' | 'other';
export type ScheduleStatus = 'scheduled' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'rescheduled' | 'no_show';

// Authorization Types
export interface Authorization {
  id: string;
  type: AuthorizationType;
  companyId: string;
  companyName: string;
  employeeId: string;
  employeeName: string;
  authorizedBy: string;
  authorizationDate: Date;
  expirationDate: Date;
  verificationCode: string;
  status: 'valid' | 'expired' | 'revoked';
  signature?: string;
  signedBy?: string;
  purpose: string;
  createdAt: Date;
  updatedAt: Date;
}

export type AuthorizationType = 'workPermit' | 'representation' | 'negotiation' | 'collection' | 'inspection' | 'general';

// Financial Types
export interface Contribution {
  id: string;
  type: ContributionType;
  companyId: string;
  companyName: string;
  amount: number;
  dueDate: Date;
  paymentDate?: Date;
  status: PaymentStatus;
  reference: string;
  period: string;
  paymentMethod?: PaymentMethod;
  slipNumber?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type ContributionType = 'monthly' | 'annual' | 'special' | 'fee' | 'fine' | 'other';
export type PaymentStatus = 'pending' | 'paid' | 'overdue' | 'cancelled';
export type PaymentMethod = 'bank_slip' | 'transfer' | 'pix' | 'debit' | 'credit';

// Payment Slip Types
export interface PaymentSlip {
  id: string;
  slipNumber: string;
  barcode: string;
  companyId: string;
  companyName: string;
  amount: number;
  dueDate: Date;
  issueDate: Date;
  instructions: string;
  lateFee: number;
  interestRate: number;
  discount?: number;
  discountDate?: Date;
  status: 'pending' | 'paid' | 'expired' | 'cancelled';
  paidAt?: Date;
  createdAt: Date;
}

// Visit Types
export interface Visit {
  id: string;
  companyId: string;
  companyName: string;
  visitDate: Date;
  visitTime: string;
  visitType: VisitType;
  purpose: string;
  visitedBy: string;
  contactPerson: string;
  notes: string;
  photos: string[];
  location?: {
    latitude: number;
    longitude: number;
  };
  signature?: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  followUp: boolean;
  followUpDate?: Date;
  followUpNotes?: string;
  syncStatus: 'synced' | 'pending';
  createdAt: Date;
  updatedAt: Date;
}

export type VisitType = 'routine' | 'inspection' | 'followUp' | 'complaint' | 'orientation' | 'audit' | 'other';

// Report Types
export interface Report {
  id: string;
  type: ReportType;
  title: string;
  dateRange: {
    start: Date;
    end: Date;
  };
  filters: Record<string, unknown>;
  generatedBy: string;
  generatedAt: Date;
  format: 'pdf' | 'excel' | 'csv';
  url?: string;
}

export type ReportType = 'financial' | 'contributions' | 'companies' | 'agreements' | 'visits' | 'services' | 'payments' | 'overdue' | 'activity';

// Settings Types
export interface Settings {
  organization: {
    name: string;
    logo?: string;
    address: Address;
    phone: string;
    email: string;
    website?: string;
    taxId: string;
  };
  financial: {
    defaultCurrency: string;
    fiscalYearStart: number;
    lateFeePercentage: number;
    interestRate: number;
    gracePeriod: number;
  };
  notifications: {
    emailNotifications: boolean;
    smsNotifications: boolean;
    paymentReminders: boolean;
    reminderDays: number[];
  };
  integration: {
    sicoobApiKey?: string;
    sicoobAccountNumber?: string;
    sicoobAgency?: string;
    webhookUrl?: string;
  };
  appearance: {
    theme: 'light' | 'dark' | 'system';
    language: 'en' | 'pt';
    dateFormat: string;
    timeFormat: string;
  };
}

// Dashboard Types
export interface DashboardStats {
  totalCompanies: number;
  activeCompanies: number;
  activeAgreements: number;
  expiringAgreements: number;
  pendingPayments: number;
  overduePayments: number;
  scheduledServices: number;
  monthlyRevenue: number;
  yearlyRevenue: number;
}

export interface Activity {
  id: string;
  type: 'company' | 'agreement' | 'payment' | 'visit' | 'authorization' | 'form';
  action: string;
  description: string;
  userId: string;
  userName: string;
  timestamp: Date;
  metadata?: Record<string, unknown>;
}

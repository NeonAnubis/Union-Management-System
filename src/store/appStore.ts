import { create } from 'zustand';
import {
  Company,
  Agreement,
  Form,
  FormSubmission,
  Schedule,
  Authorization,
  Contribution,
  PaymentSlip,
  Visit,
  User,
  DashboardStats,
  Activity,
  Settings,
} from '@/types';
import {
  mockCompanies,
  mockAgreements,
  mockForms,
  mockFormSubmissions,
  mockSchedules,
  mockAuthorizations,
  mockContributions,
  mockPaymentSlips,
  mockVisits,
  mockUsers,
  mockDashboardStats,
  mockActivities,
  mockSettings,
} from '@/data/mockData';
import { v4 as uuidv4 } from 'uuid';

interface AppState {
  // Data
  companies: Company[];
  agreements: Agreement[];
  forms: Form[];
  formSubmissions: FormSubmission[];
  schedules: Schedule[];
  authorizations: Authorization[];
  contributions: Contribution[];
  paymentSlips: PaymentSlip[];
  visits: Visit[];
  users: User[];
  dashboardStats: DashboardStats;
  activities: Activity[];
  settings: Settings;

  // Loading states
  isLoading: boolean;

  // Actions - Companies
  addCompany: (company: Omit<Company, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateCompany: (id: string, company: Partial<Company>) => void;
  deleteCompany: (id: string) => void;

  // Actions - Agreements
  addAgreement: (agreement: Omit<Agreement, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateAgreement: (id: string, agreement: Partial<Agreement>) => void;
  deleteAgreement: (id: string) => void;

  // Actions - Schedules
  addSchedule: (schedule: Omit<Schedule, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateSchedule: (id: string, schedule: Partial<Schedule>) => void;
  deleteSchedule: (id: string) => void;

  // Actions - Authorizations
  addAuthorization: (authorization: Omit<Authorization, 'id' | 'createdAt' | 'updatedAt' | 'verificationCode'>) => void;
  updateAuthorization: (id: string, authorization: Partial<Authorization>) => void;
  revokeAuthorization: (id: string) => void;

  // Actions - Contributions
  addContribution: (contribution: Omit<Contribution, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateContribution: (id: string, contribution: Partial<Contribution>) => void;
  markContributionAsPaid: (id: string, paymentMethod: string) => void;

  // Actions - Payment Slips
  generatePaymentSlip: (contributionId: string) => PaymentSlip;
  updatePaymentSlip: (id: string, slip: Partial<PaymentSlip>) => void;

  // Actions - Visits
  addVisit: (visit: Omit<Visit, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateVisit: (id: string, visit: Partial<Visit>) => void;
  deleteVisit: (id: string) => void;

  // Actions - Users
  addUser: (user: Omit<User, 'id' | 'createdAt' | 'updatedAt' | 'lastLogin'>) => void;
  updateUser: (id: string, user: Partial<User>) => void;
  deleteUser: (id: string) => void;

  // Actions - Settings
  updateSettings: (settings: Partial<Settings>) => void;

  // Actions - Activity
  addActivity: (activity: Omit<Activity, 'id' | 'timestamp'>) => void;

  // Utility
  refreshDashboardStats: () => void;
}

const generateVerificationCode = (): string => {
  const year = new Date().getFullYear();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  const count = String(Math.floor(Math.random() * 999) + 1).padStart(3, '0');
  return `AUTH-${year}-${count}-${random}`;
};

const generateSlipNumber = (): string => {
  const year = new Date().getFullYear();
  const random = String(Math.floor(Math.random() * 99999) + 1).padStart(5, '0');
  return `BOL-${year}-${random}`;
};

const generateBarcode = (): string => {
  // Generate a mock Brazilian bank slip barcode
  const random = () => String(Math.floor(Math.random() * 99999)).padStart(5, '0');
  return `23793.${random()} ${random()}.${random()} ${random()}.${random()} 1 ${random()}${random()}`;
};

export const useAppStore = create<AppState>((set, get) => ({
  // Initial data from mock
  companies: mockCompanies,
  agreements: mockAgreements,
  forms: mockForms,
  formSubmissions: mockFormSubmissions,
  schedules: mockSchedules,
  authorizations: mockAuthorizations,
  contributions: mockContributions,
  paymentSlips: mockPaymentSlips,
  visits: mockVisits,
  users: mockUsers,
  dashboardStats: mockDashboardStats,
  activities: mockActivities,
  settings: mockSettings,
  isLoading: false,

  // Company actions
  addCompany: (company) => {
    const newCompany: Company = {
      ...company,
      id: uuidv4(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    set((state) => ({
      companies: [...state.companies, newCompany],
    }));
    get().refreshDashboardStats();
  },

  updateCompany: (id, company) => {
    set((state) => ({
      companies: state.companies.map((c) =>
        c.id === id ? { ...c, ...company, updatedAt: new Date() } : c
      ),
    }));
  },

  deleteCompany: (id) => {
    set((state) => ({
      companies: state.companies.filter((c) => c.id !== id),
    }));
    get().refreshDashboardStats();
  },

  // Agreement actions
  addAgreement: (agreement) => {
    const newAgreement: Agreement = {
      ...agreement,
      id: uuidv4(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    set((state) => ({
      agreements: [...state.agreements, newAgreement],
    }));
    get().refreshDashboardStats();
  },

  updateAgreement: (id, agreement) => {
    set((state) => ({
      agreements: state.agreements.map((a) =>
        a.id === id ? { ...a, ...agreement, updatedAt: new Date() } : a
      ),
    }));
  },

  deleteAgreement: (id) => {
    set((state) => ({
      agreements: state.agreements.filter((a) => a.id !== id),
    }));
    get().refreshDashboardStats();
  },

  // Schedule actions
  addSchedule: (schedule) => {
    const newSchedule: Schedule = {
      ...schedule,
      id: uuidv4(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    set((state) => ({
      schedules: [...state.schedules, newSchedule],
    }));
    get().refreshDashboardStats();
  },

  updateSchedule: (id, schedule) => {
    set((state) => ({
      schedules: state.schedules.map((s) =>
        s.id === id ? { ...s, ...schedule, updatedAt: new Date() } : s
      ),
    }));
  },

  deleteSchedule: (id) => {
    set((state) => ({
      schedules: state.schedules.filter((s) => s.id !== id),
    }));
    get().refreshDashboardStats();
  },

  // Authorization actions
  addAuthorization: (authorization) => {
    const newAuthorization: Authorization = {
      ...authorization,
      id: uuidv4(),
      verificationCode: generateVerificationCode(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    set((state) => ({
      authorizations: [...state.authorizations, newAuthorization],
    }));
  },

  updateAuthorization: (id, authorization) => {
    set((state) => ({
      authorizations: state.authorizations.map((a) =>
        a.id === id ? { ...a, ...authorization, updatedAt: new Date() } : a
      ),
    }));
  },

  revokeAuthorization: (id) => {
    set((state) => ({
      authorizations: state.authorizations.map((a) =>
        a.id === id ? { ...a, status: 'revoked', updatedAt: new Date() } : a
      ),
    }));
  },

  // Contribution actions
  addContribution: (contribution) => {
    const newContribution: Contribution = {
      ...contribution,
      id: uuidv4(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    set((state) => ({
      contributions: [...state.contributions, newContribution],
    }));
    get().refreshDashboardStats();
  },

  updateContribution: (id, contribution) => {
    set((state) => ({
      contributions: state.contributions.map((c) =>
        c.id === id ? { ...c, ...contribution, updatedAt: new Date() } : c
      ),
    }));
  },

  markContributionAsPaid: (id, paymentMethod) => {
    set((state) => ({
      contributions: state.contributions.map((c) =>
        c.id === id
          ? {
              ...c,
              status: 'paid',
              paymentDate: new Date(),
              paymentMethod: paymentMethod as Contribution['paymentMethod'],
              updatedAt: new Date(),
            }
          : c
      ),
    }));
    get().refreshDashboardStats();
  },

  // Payment Slip actions
  generatePaymentSlip: (contributionId) => {
    const contribution = get().contributions.find((c) => c.id === contributionId);
    if (!contribution) throw new Error('Contribution not found');

    const newSlip: PaymentSlip = {
      id: uuidv4(),
      slipNumber: generateSlipNumber(),
      barcode: generateBarcode(),
      companyId: contribution.companyId,
      companyName: contribution.companyName,
      amount: contribution.amount,
      dueDate: contribution.dueDate,
      issueDate: new Date(),
      instructions: 'Não receber após o vencimento. Após vencimento cobrar multa de 2% e juros de 1% ao mês.',
      lateFee: get().settings.financial.lateFeePercentage,
      interestRate: get().settings.financial.interestRate,
      status: 'pending',
      createdAt: new Date(),
    };

    set((state) => ({
      paymentSlips: [...state.paymentSlips, newSlip],
      contributions: state.contributions.map((c) =>
        c.id === contributionId ? { ...c, slipNumber: newSlip.slipNumber } : c
      ),
    }));

    return newSlip;
  },

  updatePaymentSlip: (id, slip) => {
    set((state) => ({
      paymentSlips: state.paymentSlips.map((s) =>
        s.id === id ? { ...s, ...slip } : s
      ),
    }));
  },

  // Visit actions
  addVisit: (visit) => {
    const newVisit: Visit = {
      ...visit,
      id: uuidv4(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    set((state) => ({
      visits: [...state.visits, newVisit],
    }));
  },

  updateVisit: (id, visit) => {
    set((state) => ({
      visits: state.visits.map((v) =>
        v.id === id ? { ...v, ...visit, updatedAt: new Date() } : v
      ),
    }));
  },

  deleteVisit: (id) => {
    set((state) => ({
      visits: state.visits.filter((v) => v.id !== id),
    }));
  },

  // User actions
  addUser: (user) => {
    const newUser: User = {
      ...user,
      id: uuidv4(),
      lastLogin: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    set((state) => ({
      users: [...state.users, newUser],
    }));
  },

  updateUser: (id, user) => {
    set((state) => ({
      users: state.users.map((u) =>
        u.id === id ? { ...u, ...user, updatedAt: new Date() } : u
      ),
    }));
  },

  deleteUser: (id) => {
    set((state) => ({
      users: state.users.filter((u) => u.id !== id),
    }));
  },

  // Settings actions
  updateSettings: (settings) => {
    set((state) => ({
      settings: { ...state.settings, ...settings },
    }));
  },

  // Activity actions
  addActivity: (activity) => {
    const newActivity: Activity = {
      ...activity,
      id: uuidv4(),
      timestamp: new Date(),
    };
    set((state) => ({
      activities: [newActivity, ...state.activities].slice(0, 50),
    }));
  },

  // Utility
  refreshDashboardStats: () => {
    const state = get();
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const stats: DashboardStats = {
      totalCompanies: state.companies.length,
      activeCompanies: state.companies.filter((c) => c.status === 'active').length,
      activeAgreements: state.agreements.filter((a) => a.status === 'active').length,
      expiringAgreements: state.agreements.filter(
        (a) => a.status === 'active' && new Date(a.expirationDate) <= thirtyDaysFromNow
      ).length,
      pendingPayments: state.contributions.filter((c) => c.status === 'pending').length,
      overduePayments: state.contributions.filter((c) => c.status === 'overdue').length,
      scheduledServices: state.schedules.filter(
        (s) => s.status === 'scheduled' || s.status === 'confirmed'
      ).length,
      monthlyRevenue: state.contributions
        .filter((c) => c.status === 'paid' && c.paymentDate)
        .filter((c) => {
          const paymentDate = new Date(c.paymentDate!);
          return (
            paymentDate.getMonth() === now.getMonth() &&
            paymentDate.getFullYear() === now.getFullYear()
          );
        })
        .reduce((sum, c) => sum + c.amount, 0),
      yearlyRevenue: state.contributions
        .filter((c) => c.status === 'paid' && c.paymentDate)
        .filter((c) => {
          const paymentDate = new Date(c.paymentDate!);
          return paymentDate.getFullYear() === now.getFullYear();
        })
        .reduce((sum, c) => sum + c.amount, 0),
    };

    set({ dashboardStats: stats });
  },
}));

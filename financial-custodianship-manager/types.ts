
export interface Organization {
  id: string;
  name: string;
}

export interface Individual {
  id: string;
  name: string;
  allocatedAmount: number;
}

export interface Expense {
  id: string;
  individualId: string;
  amount: number;
  description: string;
  date: string; // ISO string format
  invoiceImage?: string; // base64 encoded image
}

export interface Settings {
  currency: 'SAR' | 'USD' | 'EUR';
}

export type View = 'dashboard' | 'individuals' | 'expenses' | 'reports' | 'settings';

export interface AppContextType {
  // Organization management
  organizations: Organization[];
  activeOrganizationId: string | null;
  addOrganization: (name: string) => void;
  switchOrganization: (id: string | null) => void;
  getActiveOrganization: () => Organization | undefined;

  // Data for the active organization
  individuals: Individual[];
  addIndividual: (individual: Omit<Individual, 'id'>) => void;
  updateIndividual: (individual: Individual) => void;
  deleteIndividual: (id: string) => void;
  expenses: Expense[];
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  deleteExpense: (id: string) => void;
  settings: Settings;
  updateSettings: (newSettings: Partial<Settings>) => void;
}

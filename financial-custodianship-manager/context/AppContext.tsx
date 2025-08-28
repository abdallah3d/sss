import React, { createContext, useContext, ReactNode, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Organization, Individual, Expense, Settings, AppContextType } from '../types';

const AppContext = createContext<AppContextType | undefined>(undefined);

// Define initial values outside the component to ensure stable references.
// This prevents an infinite loop in the useLocalStorage hook.
const initialOrganizations: Organization[] = [];
const initialIndividuals: Individual[] = [];
const initialExpenses: Expense[] = [];
const initialSettings: Settings = { currency: 'SAR' };

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [organizations, setOrganizations] = useLocalStorage<Organization[]>('organizations', initialOrganizations);
  const [activeOrganizationId, setActiveOrganizationId] = useLocalStorage<string | null>('activeOrganizationId', null);

  const individualKey = useMemo(() => activeOrganizationId ? `individuals_${activeOrganizationId}` : null, [activeOrganizationId]);
  const expenseKey = useMemo(() => activeOrganizationId ? `expenses_${activeOrganizationId}` : null, [activeOrganizationId]);
  const settingsKey = useMemo(() => activeOrganizationId ? `settings_${activeOrganizationId}` : null, [activeOrganizationId]);

  const [individuals, setIndividuals] = useLocalStorage<Individual[]>(individualKey, initialIndividuals);
  const [expenses, setExpenses] = useLocalStorage<Expense[]>(expenseKey, initialExpenses);
  const [settings, setSettings] = useLocalStorage<Settings>(settingsKey, initialSettings);

  // Organization Management
  const addOrganization = (name: string) => {
    const newOrg = { name, id: crypto.randomUUID() };
    const newOrgs = [...organizations, newOrg];
    setOrganizations(newOrgs);
    // Automatically switch to the new organization
    switchOrganization(newOrg.id);
  };

  const switchOrganization = (id: string | null) => {
    setActiveOrganizationId(id);
  };
  
  const getActiveOrganization = () => {
    return organizations.find(org => org.id === activeOrganizationId);
  }

  // Data Management for the active organization
  const addIndividual = (individual: Omit<Individual, 'id'>) => {
    if (!activeOrganizationId) return;
    setIndividuals(prev => [...prev, { ...individual, id: crypto.randomUUID() }]);
  };

  const updateIndividual = (updatedIndividual: Individual) => {
    if (!activeOrganizationId) return;
    setIndividuals(prev => prev.map(ind => ind.id === updatedIndividual.id ? updatedIndividual : ind));
  };
  
  const deleteIndividual = (id: string) => {
    if (!activeOrganizationId) return;
    if (window.confirm('هل أنت متأكد من حذف هذا الشخص؟ سيتم حذف جميع مصروفاته.')) {
        setIndividuals(prev => prev.filter(ind => ind.id !== id));
        setExpenses(prev => prev.filter(exp => exp.individualId !== id));
    }
  };

  const addExpense = (expense: Omit<Expense, 'id'>) => {
    if (!activeOrganizationId) return;
    setExpenses(prev => [...prev, { ...expense, id: crypto.randomUUID() }]);
  };

  const deleteExpense = (id: string) => {
    if (!activeOrganizationId) return;
     if (window.confirm('هل أنت متأكد من حذف هذا المصروف؟')) {
        setExpenses(prev => prev.filter(exp => exp.id !== id));
    }
  };

  const updateSettings = (newSettings: Partial<Settings>) => {
    if (!activeOrganizationId) return;
    setSettings(prev => ({ ...prev, ...newSettings }));
  };
  
  const value = {
    organizations,
    activeOrganizationId,
    addOrganization,
    switchOrganization,
    getActiveOrganization,
    individuals,
    addIndividual,
    updateIndividual,
    deleteIndividual,
    expenses,
    addExpense,
    deleteExpense,
    settings,
    updateSettings,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
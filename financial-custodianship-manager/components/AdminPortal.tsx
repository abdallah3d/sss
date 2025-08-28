
import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { View } from '../types';
import Sidebar from './Sidebar';
import Dashboard from './Dashboard';
import Individuals from './Individuals';
import Expenses from './Expenses';
import Reports from './Reports';
import Settings from './Settings';
import OrganizationManager from './OrganizationManager';

const AdminPortal: React.FC = () => {
  const { activeOrganizationId } = useAppContext();
  const [currentView, setCurrentView] = useState<View>('dashboard');

  if (!activeOrganizationId) {
    return <OrganizationManager />;
  }

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'individuals':
        return <Individuals />;
      case 'expenses':
        return <Expenses />;
      case 'reports':
        return <Reports />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-100 font-sans">
      <Sidebar currentView={currentView} setCurrentView={setCurrentView} />
      <main className="flex-1 p-8 overflow-y-auto">
        {renderView()}
      </main>
    </div>
  );
};

export default AdminPortal;

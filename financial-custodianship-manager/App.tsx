
import React from 'react';
import { AppProvider } from './context/AppContext';
import AdminPortal from './components/AdminPortal';
import ClientPortal from './components/ClientPortal';

const AppRouter: React.FC = () => {
  const params = new URLSearchParams(window.location.search);
  const clientId = params.get('clientId');
  const orgId = params.get('orgId');

  if (clientId && orgId) {
    return <ClientPortal clientId={clientId} orgId={orgId} />;
  }

  return <AdminPortal />;
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
};

export default App;

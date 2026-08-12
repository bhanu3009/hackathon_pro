// src/App.jsx
import { useState, useCallback } from 'react';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import Overview from './components/dashboard/Overview';
import TransactionTable from './components/transactions/TransactionTable';
import URLScanner from './components/scanner/URLScanner';
import AlertCenter from './components/alerts/AlertCenter';
import SystemSettings from './components/settings/SystemSettings';

function App() {
  const [activeView, setActiveView] = useState('overview');
  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefresh = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  const views = {
    overview:     <Overview     key={refreshKey} />,
    transactions: <TransactionTable key={refreshKey} />,
    scanner:      <URLScanner />,
    alerts:       <AlertCenter />,
    settings:     <SystemSettings />,
  };

  return (
    <div className="flex h-screen bg-[#0a0f1e] overflow-hidden">
      {/* Sidebar */}
      <Sidebar activeView={activeView} setActiveView={setActiveView} />

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header activeView={activeView} onRefresh={handleRefresh} />
        <main
          className="flex-1 overflow-y-auto p-5 sm:p-6"
          id="main-content"
          aria-label={`${activeView} view`}
        >
          {views[activeView]}
        </main>
      </div>
    </div>
  );
}

export default App;

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Events from './Events';
import './Dashboard.css';

// Get initial tab from URL hash
const getTabFromHash = () => {
  const hash = window.location.hash.replace('#', '');
  return ['home', 'events'].includes(hash) ? hash : 'home';
};

function Dashboard() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState(getTabFromHash);

  // Update URL hash when tab changes
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    window.location.hash = tab;
  };

  // Listen for browser back/forward navigation
  useEffect(() => {
    const handleHashChange = () => {
      setActiveTab(getTabFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="dashboard">
      <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <h1 className="sidebar-logo">TicketIT</h1>
          <button
            className="sidebar-toggle"
            onClick={toggleSidebar}
            aria-label="Toggle sidebar"
          >
            {sidebarOpen ? '←' : '→'}
          </button>
        </div>

        <nav className="sidebar-nav">
          <button
            className={`nav-item ${activeTab === 'home' ? 'active' : ''}`}
            onClick={() => handleTabChange('home')}
          >
            <span className="nav-icon">🏠</span>
            {sidebarOpen && <span className="nav-label">Home</span>}
          </button>
          <button
            className={`nav-item ${activeTab === 'events' ? 'active' : ''}`}
            onClick={() => handleTabChange('events')}
          >
            <span className="nav-icon">📅</span>
            {sidebarOpen && <span className="nav-label">Events</span>}
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            {sidebarOpen && (
              <>
                <div className="user-info">
                  <div className="user-avatar">
                    {user?.email?.charAt(0).toUpperCase()}
                  </div>
                  <div className="user-details">
                    <div className="user-name">{user?.company_name || 'User'}</div>
                    <div className="user-email">{user?.email}</div>
                  </div>
                </div>
              </>
            )}
          </div>
          <button
            onClick={logout}
            className="btn btn-secondary btn-signout"
          >
            {sidebarOpen ? (
              <>
                <span className="signout-icon">🚪</span>
                <span>Sign Out</span>
              </>
            ) : (
              <span className="signout-icon">🚪</span>
            )}
          </button>
        </div>
      </aside>

      <main className={`dashboard-main ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        <div className="dashboard-content">
          {activeTab === 'home' && (
            <>
              <h2>Welcome, {user?.company_name || user?.email}!</h2>
              <p className="dashboard-subtitle">Your event management dashboard</p>

              <div className="dashboard-cards">
                <div className="dashboard-card">
                  <h3>Events</h3>
                  <p>Manage your events</p>
                  <button
                    onClick={() => handleTabChange('events')}
                    className="btn btn-primary"
                  >
                    Go to Events
                  </button>
                </div>

                <div className="dashboard-card">
                  <h3>Analytics</h3>
                  <p>View ticket sales</p>
                  <button className="btn btn-primary">Coming Soon</button>
                </div>
              </div>
            </>
          )}
          {activeTab === 'events' && <Events />}
        </div>
      </main>
    </div>
  );
}

export default Dashboard;

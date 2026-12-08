import React, { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ReportLostPage from './pages/ReportLostPage';
import ReportFoundPage from './pages/ReportFoundPage';
import MatchesPage from './pages/MatchesPage';
import ChatPage from './pages/ChatPage';
import BrowseItemsPage from './pages/BrowseItemsPage';
import AdminPortalPage from './pages/AdminPortalPage';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

function App() {
  const { user, isAuthenticated, loading } = useAuth();
  const [activePage, setActivePage] = useState('dashboard');
  const [selectedLostItemForMatch, setSelectedLostItemForMatch] = useState(null);
  const [activeChatRoom, setActiveChatRoom] = useState(null);

  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      setActivePage('admin');
    } else if (!isAuthenticated) {
      setActivePage('dashboard');
    }
  }, [isAuthenticated, user?.role]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#C4161C] border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-xs font-bold text-slate-600 tracking-wider uppercase">
          Loading Chitkara University Portal...
        </p>
      </div>
    );
  }

  // If student is not logged in, render the official Chalkpad-style login page
  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      <Navbar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <main className="flex-1">
        {activePage === 'dashboard' && (
          <DashboardPage
            setActivePage={setActivePage}
            setSelectedLostItemForMatch={setSelectedLostItemForMatch}
          />
        )}

        {activePage === 'report-lost' && (
          <ReportLostPage
            setActivePage={setActivePage}
            setSelectedLostItemForMatch={setSelectedLostItemForMatch}
          />
        )}

        {activePage === 'report-found' && (
          <ReportFoundPage
            setActivePage={setActivePage}
          />
        )}

        {activePage === 'matches' && (
          <MatchesPage
            lostItem={selectedLostItemForMatch}
            setActivePage={setActivePage}
            setActiveChatRoom={setActiveChatRoom}
          />
        )}

        {activePage === 'chat' && (
          <ChatPage
            chatRoom={activeChatRoom}
            setActiveChatRoom={setActiveChatRoom}
            setActivePage={setActivePage}
          />
        )}

        {activePage === 'chats' && (
          <ChatPage
            chatRoom={activeChatRoom}
            setActiveChatRoom={setActiveChatRoom}
            setActivePage={setActivePage}
          />
        )}

        {activePage === 'browse' && (
          <BrowseItemsPage
            setActivePage={setActivePage}
            setSelectedLostItemForMatch={setSelectedLostItemForMatch}
            setActiveChatRoom={setActiveChatRoom}
          />
        )}

        {activePage === 'admin' && user?.role === 'admin' && (
          <AdminPortalPage />
        )}
      </main>

      <Footer />
    </div>
  );
}

export default App;

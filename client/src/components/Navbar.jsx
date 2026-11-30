import React from 'react';
import ChitkaraLogo from './ChitkaraLogo';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { 
  Home, 
  Search, 
  PlusCircle, 
  MessageSquare, 
  LogOut, 
  Layers,
  ShieldCheck,
  UserCheck
} from 'lucide-react';

const Navbar = ({ activePage, setActivePage, chatBadgeCount = 0 }) => {
  const { user, logout, isAdmin } = useAuth();
  const { isConnected } = useSocket();

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
      {/* Top Academic Ribbon */}
      <div className="bg-[#C4161C] text-white text-xs px-4 py-1.5 flex justify-between items-center font-medium">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
          <span>Official Campus Network • CUIET Rajpura (NH-64, Patiala Highway)</span>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <span>Course: 24CAI0303 - Back End Engineering</span>
          <span className="hidden sm:inline opacity-80">|</span>
          <span className="hidden sm:inline text-red-100 font-semibold">Chitkara University</span>
        </div>
      </div>

      {/* Main Nav Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div 
            className="cursor-pointer transition-transform active:scale-95"
            onClick={() => setActivePage('dashboard')}
          >
            <ChitkaraLogo size="md" />
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            <button
              onClick={() => setActivePage('dashboard')}
              className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-semibold transition-all ${
                activePage === 'dashboard'
                  ? 'bg-red-50 text-[#C4161C] border-b-2 border-[#C4161C]'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Home className="w-4 h-4" />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => setActivePage('report-lost')}
              className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-semibold transition-all ${
                activePage === 'report-lost'
                  ? 'bg-red-50 text-[#C4161C] border-b-2 border-[#C4161C]'
                  : 'text-slate-600 hover:text-[#C4161C] hover:bg-red-50/50'
              }`}
            >
              <Search className="w-4 h-4" />
              <span>Lost Item</span>
            </button>

            <button
              onClick={() => setActivePage('report-found')}
              className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-semibold transition-all ${
                activePage === 'report-found'
                  ? 'bg-emerald-50 text-emerald-700 border-b-2 border-emerald-600'
                  : 'text-slate-600 hover:text-emerald-700 hover:bg-emerald-50/50'
              }`}
            >
              <PlusCircle className="w-4 h-4" />
              <span>Found Item</span>
            </button>

            <button
              onClick={() => setActivePage('browse')}
              className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-semibold transition-all ${
                activePage === 'browse'
                  ? 'bg-slate-100 text-slate-900'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Browse All</span>
            </button>

            <button
              onClick={() => setActivePage('chats')}
              className={`relative flex items-center gap-2 px-3 py-2 rounded-md text-sm font-semibold transition-all ${
                activePage === 'chats'
                  ? 'bg-red-50 text-[#C4161C] border-b-2 border-[#C4161C]'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>Campus Chats</span>
              {chatBadgeCount > 0 && (
                <span className="w-5 h-5 bg-[#C4161C] text-white text-[11px] font-bold rounded-full flex items-center justify-center">
                  {chatBadgeCount}
                </span>
              )}
            </button>

            {/* Admin Desk Link - only visible to Admin */}
            {isAdmin && (
              <button
                onClick={() => setActivePage('admin')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm ${
                  activePage === 'admin'
                    ? 'bg-slate-900 text-white ring-2 ring-slate-700'
                    : 'bg-red-50 text-[#C4161C] hover:bg-[#C4161C] hover:text-white border border-red-200'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Admin Desk</span>
              </button>
            )}
          </nav>

          {/* User Profile Card & Sign Out */}
          <div className="flex items-center gap-3">
            {user && (
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-full py-1 px-3">
                <div className={`w-7 h-7 rounded-full text-white text-xs font-bold flex items-center justify-center uppercase ${
                  user.role === 'admin' ? 'bg-slate-900' : 'bg-[#C4161C]'
                }`}>
                  {user.role === 'admin' ? '👑' : (user.name ? user.name.charAt(0) : 'S')}
                </div>
                <div className="hidden lg:flex flex-col text-left">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-800 leading-tight truncate max-w-[120px]">{user.name}</span>
                    {user.role === 'admin' && (
                      <span className="text-[9px] font-black uppercase bg-[#C4161C] text-white px-1.5 py-0.2 rounded">
                        ADMIN
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-500 leading-none">{user.rollNumber || user.email}</span>
                </div>
              </div>
            )}

            <button
              onClick={logout}
              title="Sign Out"
              className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mobile Navigation bar */}
        <div className="md:hidden flex justify-around py-2 border-t border-slate-200 text-xs">
          <button
            onClick={() => setActivePage('dashboard')}
            className={`flex flex-col items-center py-1 ${activePage === 'dashboard' ? 'text-[#C4161C] font-bold' : 'text-slate-600'}`}
          >
            <Home className="w-4 h-4" />
            <span>Home</span>
          </button>
          <button
            onClick={() => setActivePage('report-lost')}
            className={`flex flex-col items-center py-1 ${activePage === 'report-lost' ? 'text-[#C4161C] font-bold' : 'text-slate-600'}`}
          >
            <Search className="w-4 h-4" />
            <span>Lost</span>
          </button>
          <button
            onClick={() => setActivePage('report-found')}
            className={`flex flex-col items-center py-1 ${activePage === 'report-found' ? 'text-emerald-700 font-bold' : 'text-slate-600'}`}
          >
            <PlusCircle className="w-4 h-4" />
            <span>Found</span>
          </button>
          <button
            onClick={() => setActivePage('browse')}
            className={`flex flex-col items-center py-1 ${activePage === 'browse' ? 'text-slate-900 font-bold' : 'text-slate-600'}`}
          >
            <Layers className="w-4 h-4" />
            <span>Browse</span>
          </button>
          {isAdmin && (
            <button
              onClick={() => setActivePage('admin')}
              className={`flex flex-col items-center py-1 ${activePage === 'admin' ? 'text-slate-900 font-bold' : 'text-slate-600'}`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Admin</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;

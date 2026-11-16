import React from 'react';
import ChitkaraLogo from './ChitkaraLogo';
import { useAuth, DEMO_STUDENTS } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { 
  Home, 
  Search, 
  PlusCircle, 
  MessageSquare, 
  LogOut, 
  User, 
  Radio, 
  Layers,
  ChevronDown
} from 'lucide-react';

const Navbar = ({ activePage, setActivePage, chatBadgeCount = 0 }) => {
  const { user, logout, quickDemoLogin } = useAuth();
  const { isConnected } = useSocket();
  const [showSwitchMenu, setShowSwitchMenu] = React.useState(false);

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
      {/* Top Academic Ribbon */}
      <div className="bg-[#C4161C] text-white text-xs px-4 py-1.5 flex justify-between items-center font-medium">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
          <span>Official Campus Portal • CUIET Rajpura (NH-64, Patiala Highway)</span>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <span>Course: 24CAI0303 - Back End Engineering</span>
          <span className="hidden sm:inline opacity-80">|</span>
          <span className="hidden sm:inline text-red-100">Team Project</span>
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
          </nav>

          {/* User Profile & Demo Switcher */}
          <div className="flex items-center gap-3">
            {/* Quick Demo Switcher Pill */}
            <div className="relative">
              <button
                onClick={() => setShowSwitchMenu(!showSwitchMenu)}
                className="hidden sm:flex items-center gap-1.5 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1.5 rounded-full border border-slate-200 font-medium transition-colors"
                title="Switch between test students for viva & demo"
              >
                <Radio className="w-3.5 h-3.5 text-[#C4161C]" />
                <span>Switch Student</span>
                <ChevronDown className="w-3 h-3 text-slate-500" />
              </button>

              {showSwitchMenu && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl border border-slate-200 py-1.5 z-50 text-xs">
                  <div className="px-3 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    Quick Switch Team Profile
                  </div>
                  {DEMO_STUDENTS.map((st, idx) => (
                    <button
                      key={st.rollNumber}
                      onClick={async () => {
                        setShowSwitchMenu(false);
                        await quickDemoLogin(idx);
                      }}
                      className={`w-full text-left px-3 py-2 hover:bg-red-50 transition-colors flex flex-col ${
                        user?.rollNumber === st.rollNumber ? 'bg-red-50/70 font-bold text-[#C4161C]' : 'text-slate-700'
                      }`}
                    >
                      <span className="font-semibold">{st.name}</span>
                      <span className="text-[10px] text-slate-500">{st.rollNumber} • {st.department.split('-')[1]?.trim() || st.department}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Current User Card */}
            {user && (
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-full py-1 px-3">
                <div className="w-7 h-7 rounded-full bg-[#C4161C] text-white text-xs font-bold flex items-center justify-center uppercase">
                  {user.name.charAt(0)}
                </div>
                <div className="hidden lg:flex flex-col text-left">
                  <span className="text-xs font-bold text-slate-800 leading-tight">{user.name}</span>
                  <span className="text-[10px] text-slate-500 leading-none">{user.rollNumber}</span>
                </div>
              </div>
            )}

            {/* Logout button */}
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
          <button
            onClick={() => setActivePage('chats')}
            className={`flex flex-col items-center py-1 ${activePage === 'chats' ? 'text-[#C4161C] font-bold' : 'text-slate-600'}`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Chats</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;

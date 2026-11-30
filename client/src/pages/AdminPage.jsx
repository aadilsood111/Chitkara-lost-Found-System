import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { 
  ShieldCheck, 
  Users, 
  Search, 
  PlusCircle, 
  Trash2, 
  CheckCircle, 
  AlertTriangle, 
  MapPin, 
  Clock, 
  RefreshCw,
  FileText,
  Filter,
  BarChart3,
  Layers,
  ArrowRight
} from 'lucide-react';

const AdminPage = ({ setActivePage }) => {
  const { user, isAdmin } = useAuth();
  
  // Tabs: 'metrics', 'lost', 'found', 'users'
  const [activeTab, setActiveTab] = useState('metrics');
  const [metrics, setMetrics] = useState(null);
  const [lostItems, setLostItems] = useState([]);
  const [foundItems, setFoundItems] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const loadAdminData = async () => {
    try {
      setLoading(true);
      const [metricsRes, itemsRes, usersRes] = await Promise.all([
        api.get('/admin/metrics'),
        api.get('/admin/items'),
        api.get('/admin/users')
      ]);

      if (metricsRes.data.success) setMetrics(metricsRes.data.metrics);
      if (itemsRes.data.success) {
        setLostItems(itemsRes.data.lostItems || []);
        setFoundItems(itemsRes.data.foundItems || []);
      }
      if (usersRes.data.success) setUsersList(usersRes.data.users || []);
    } catch (err) {
      console.error('Error fetching admin data:', err);
      setFeedback({ type: 'error', message: 'Failed to load administrator records.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const showFeedback = (type, message) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback({ type: '', message: '' }), 4000);
  };

  // Delete Lost Item
  const handleDeleteLost = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete lost report "${title}"?`)) return;
    try {
      setActionLoading(true);
      const res = await api.delete(`/admin/items/lost/${id}`);
      if (res.data.success) {
        showFeedback('success', `Lost item report deleted.`);
        setLostItems(prev => prev.filter(item => item.id !== id && item._id !== id));
      }
    } catch (err) {
      showFeedback('error', 'Error deleting item.');
    } finally {
      setActionLoading(false);
    }
  };

  // Delete Found Item
  const handleDeleteFound = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete found report "${title}"?`)) return;
    try {
      setActionLoading(true);
      const res = await api.delete(`/admin/items/found/${id}`);
      if (res.data.success) {
        showFeedback('success', `Found item report deleted.`);
        setFoundItems(prev => prev.filter(item => item.id !== id && item._id !== id));
      }
    } catch (err) {
      showFeedback('error', 'Error deleting item.');
    } finally {
      setActionLoading(false);
    }
  };

  // Update Lost Status
  const handleUpdateLostStatus = async (id, newStatus) => {
    try {
      setActionLoading(true);
      const res = await api.put(`/admin/items/lost/${id}/status`, { status: newStatus });
      if (res.data.success) {
        showFeedback('success', `Status updated to ${newStatus}.`);
        setLostItems(prev => prev.map(item => (item.id === id || item._id === id) ? { ...item, status: newStatus } : item));
      }
    } catch (err) {
      showFeedback('error', 'Error updating status.');
    } finally {
      setActionLoading(false);
    }
  };

  // Update Found Status
  const handleUpdateFoundStatus = async (id, newStatus) => {
    try {
      setActionLoading(true);
      const res = await api.put(`/admin/items/found/${id}/status`, { status: newStatus });
      if (res.data.success) {
        showFeedback('success', `Status updated to ${newStatus}.`);
        setFoundItems(prev => prev.map(item => (item.id === id || item._id === id) ? { ...item, status: newStatus } : item));
      }
    } catch (err) {
      showFeedback('error', 'Error updating status.');
    } finally {
      setActionLoading(false);
    }
  };

  // Delete User
  const handleDeleteUser = async (id, name, roll) => {
    if (!window.confirm(`Are you sure you want to remove student "${name}" (${roll}) from the university registry?`)) return;
    try {
      setActionLoading(true);
      const res = await api.delete(`/admin/users/${id}`);
      if (res.data.success) {
        showFeedback('success', `Student ${name} removed.`);
        setUsersList(prev => prev.filter(u => u.id !== id && u._id !== id));
      }
    } catch (err) {
      showFeedback('error', err.response?.data?.message || 'Error removing student.');
    } finally {
      setActionLoading(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto my-20 p-8 bg-white rounded-2xl border border-red-200 text-center shadow-lg">
        <AlertTriangle className="w-12 h-12 text-[#C4161C] mx-auto mb-3" />
        <h2 className="text-xl font-bold text-slate-800">Administrator Access Required</h2>
        <p className="text-xs text-slate-500 mt-2 mb-6">
          This portal is restricted to authorized administrative personnel. Please log in using the official admin account.
        </p>
        <button
          onClick={() => setActivePage('dashboard')}
          className="bg-[#C4161C] text-white text-xs font-bold py-2.5 px-6 rounded-lg shadow-md"
        >
          Return to Student Dashboard
        </button>
      </div>
    );
  }

  // Filter lists by search query
  const filteredLost = lostItems.filter(item => 
    !searchQuery || 
    (item.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (item.category || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (item.userName || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredFound = foundItems.filter(item => 
    !searchQuery || 
    (item.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (item.category || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (item.foundLocation || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredUsers = usersList.filter(u => 
    !searchQuery || 
    (u.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (u.rollNumber || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (u.email || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Top Admin Header */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-xl border-l-8 border-[#C4161C] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 bg-[#C4161C] text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Authorized Administration Desk</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Chitkara Campus Moderation Portal
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Logged in as <strong className="text-white">{user?.name}</strong> ({user?.email}) • Complete supervisory oversight of lost queries, found belongings, and student registries.
          </p>
        </div>

        <button
          onClick={loadAdminData}
          disabled={loading || actionLoading}
          className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-2 self-start md:self-auto transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Feedback Toast */}
      {feedback.message && (
        <div className={`p-4 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all ${
          feedback.type === 'error' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
        }`}>
          {feedback.type === 'error' ? <AlertTriangle className="w-4 h-4 flex-shrink-0" /> : <CheckCircle className="w-4 h-4 flex-shrink-0" />}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Admin KPI Metrics Strip */}
      {metrics && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="text-[11px] font-bold uppercase">Real Students</span>
              <Users className="w-4 h-4 text-[#C4161C]" />
            </div>
            <div className="text-2xl font-black text-slate-900">{metrics.totalUsers}</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Registered Accounts</div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="text-[11px] font-bold uppercase">Lost Queries</span>
              <Search className="w-4 h-4 text-[#C4161C]" />
            </div>
            <div className="text-2xl font-black text-slate-900">{metrics.activeLostReports}</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Active / {metrics.totalLostReports} Total</div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="text-[11px] font-bold uppercase">Found in Custody</span>
              <PlusCircle className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-black text-slate-900">{metrics.activeFoundReports}</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Awaiting Claimants</div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="text-[11px] font-bold uppercase">Reunited</span>
              <CheckCircle className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-2xl font-black text-slate-900">{metrics.totalReunited}</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Safely Handed Over</div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="text-[11px] font-bold uppercase">Recovery Rate</span>
              <BarChart3 className="w-4 h-4 text-purple-600" />
            </div>
            <div className="text-2xl font-black text-slate-900">{metrics.recoveryRate}%</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Efficiency Score</div>
          </div>
        </div>
      )}

      {/* Tabs & Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Navigation Tabs */}
        <div className="flex items-center space-x-1 sm:space-x-2 bg-slate-100 p-1 rounded-xl text-xs font-bold overflow-x-auto">
          <button
            onClick={() => setActiveTab('metrics')}
            className={`px-3.5 py-2 rounded-lg transition-all ${activeTab === 'metrics' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('lost')}
            className={`px-3.5 py-2 rounded-lg transition-all ${activeTab === 'lost' ? 'bg-[#C4161C] text-white shadow-sm' : 'text-slate-600 hover:text-[#C4161C]'}`}
          >
            Lost Items ({lostItems.length})
          </button>
          <button
            onClick={() => setActiveTab('found')}
            className={`px-3.5 py-2 rounded-lg transition-all ${activeTab === 'found' ? 'bg-emerald-700 text-white shadow-sm' : 'text-slate-600 hover:text-emerald-700'}`}
          >
            Found Items ({foundItems.length})
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`px-3.5 py-2 rounded-lg transition-all ${activeTab === 'users' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
          >
            Registered Students ({usersList.filter(u => u.role !== 'admin').length})
          </button>
        </div>

        {/* Global Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search items, roll no, name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C4161C]"
          />
        </div>
      </div>

      {/* TAB CONTENT: 1. OVERVIEW */}
      {activeTab === 'metrics' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#C4161C]" />
              <span>Campus Security & Moderation Guidelines</span>
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              As the administrator, you hold root privileges across Chitkara University Rajpura campus lost and found records. You can:
            </p>
            <ul className="text-xs text-slate-600 space-y-2">
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C4161C] mt-1.5 flex-shrink-0"></span>
                <span><strong>Purge Inappropriate Listings:</strong> Remove spam, test records, or duplicate entries immediately.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C4161C] mt-1.5 flex-shrink-0"></span>
                <span><strong>Directory Management:</strong> Review registered student roll numbers and authenticate department profiles.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C4161C] mt-1.5 flex-shrink-0"></span>
                <span><strong>Dispute Oversight:</strong> Monitor custody of items deposited at Edison Block, Galileo Block, and Main Gate Security cabins.</span>
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2 mb-2">
                <Users className="w-5 h-5 text-emerald-600" />
                <span>Live Student Registry Status</span>
              </h3>
              <p className="text-xs text-slate-600">
                All sample/fake demo accounts have been purged as requested. The database now exclusively records genuine students registering with their Chitkara roll numbers and official emails.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">Administrator Email:</span>
              <span className="font-bold text-slate-900 bg-slate-100 px-2 py-1 rounded">admin@chitkara.edu.in</span>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: 2. MANAGE LOST ITEMS */}
      {activeTab === 'lost' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900">
              Reported Lost Items ({filteredLost.length})
            </h3>
            <span className="text-xs text-slate-500">Supervisory Action: Status & Deletion</span>
          </div>

          {filteredLost.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-400">
              No lost item reports found. Clean slate ready for student reports!
            </div>
          ) : (
            <div className="divide-y divide-slate-100 overflow-x-auto">
              {filteredLost.map((item) => (
                <div key={item.id || item._id} className="p-4 hover:bg-slate-50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold bg-red-100 text-[#C4161C] px-2 py-0.5 rounded uppercase">
                        {item.category}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        item.status === 'resolved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {item.status.toUpperCase()}
                      </span>
                    </div>

                    <h4 className="font-bold text-sm text-slate-900">{item.title}</h4>
                    <p className="text-xs text-slate-600 line-clamp-1">{item.description}</p>
                    
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 pt-1">
                      <span>Reported by: <strong className="text-slate-700">{item.userName || 'Student'}</strong> ({item.userEmail})</span>
                      <span>Suspected Places: <strong className="text-slate-700">{(item.suspectedLocations || []).join(', ')}</strong></span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <select
                      value={item.status}
                      onChange={(e) => handleUpdateLostStatus(item.id || item._id, e.target.value)}
                      className="text-xs bg-slate-100 border border-slate-300 rounded-lg py-1 px-2 font-semibold text-slate-800"
                    >
                      <option value="open">Open</option>
                      <option value="resolved">Resolved</option>
                      <option value="flagged">Flagged</option>
                    </select>

                    <button
                      onClick={() => handleDeleteLost(item.id || item._id, item.title)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete Report"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: 3. MANAGE FOUND ITEMS */}
      {activeTab === 'found' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900">
              Reported Found Items ({filteredFound.length})
            </h3>
            <span className="text-xs text-slate-500">Supervisory Action: Status & Custody</span>
          </div>

          {filteredFound.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-400">
              No found items reported yet. Ready for campus entries!
            </div>
          ) : (
            <div className="divide-y divide-slate-100 overflow-x-auto">
              {filteredFound.map((item) => (
                <div key={item.id || item._id} className="p-4 hover:bg-slate-50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded uppercase">
                        {item.category}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        item.status === 'returned' ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {item.status.toUpperCase()}
                      </span>
                    </div>

                    <h4 className="font-bold text-sm text-slate-900">{item.title}</h4>
                    <p className="text-xs text-slate-600 line-clamp-1">{item.description}</p>
                    
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 pt-1">
                      <span>Found At: <strong className="text-slate-700">{item.foundLocation}</strong></span>
                      <span>Custody: <strong className="text-slate-700">{item.custodyStatus}</strong></span>
                      <span>Finder: <strong className="text-slate-700">{item.finderName || 'Student'}</strong></span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <select
                      value={item.status}
                      onChange={(e) => handleUpdateFoundStatus(item.id || item._id, e.target.value)}
                      className="text-xs bg-slate-100 border border-slate-300 rounded-lg py-1 px-2 font-semibold text-slate-800"
                    >
                      <option value="available">Available</option>
                      <option value="returned">Returned</option>
                      <option value="flagged">Flagged</option>
                    </select>

                    <button
                      onClick={() => handleDeleteFound(item.id || item._id, item.title)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete Report"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: 4. STUDENT DIRECTORY */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900">
              Registered Student Accounts ({filteredUsers.filter(u => u.role !== 'admin').length})
            </h3>
            <span className="text-xs text-slate-500">Only verified students from registration</span>
          </div>

          {filteredUsers.filter(u => u.role !== 'admin').length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-400">
              No registered students yet. Once real students register, they will appear in this directory!
            </div>
          ) : (
            <div className="divide-y divide-slate-100 overflow-x-auto">
              {filteredUsers.filter(u => u.role !== 'admin').map((st) => (
                <div key={st.id || st._id} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#C4161C] text-white font-bold text-xs flex items-center justify-center">
                      {(st.name || 'S').charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-slate-900">{st.name}</h4>
                      <div className="text-[11px] text-slate-500 flex items-center gap-2">
                        <span>Roll: <strong className="text-slate-700">{st.rollNumber}</strong></span>
                        <span>•</span>
                        <span>{st.email}</span>
                      </div>
                      <div className="text-[10px] text-slate-400">{st.department}</div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDeleteUser(st.id || st._id, st.name, st.rollNumber)}
                    className="text-xs text-red-600 hover:bg-red-50 py-1.5 px-3 rounded-lg border border-red-200 font-bold transition-colors flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  );
};

export default AdminPage;

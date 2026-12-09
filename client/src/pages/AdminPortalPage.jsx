import React, { useState, useEffect, useMemo } from 'react';
import api, { getAssetUrl } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import {
  ShieldCheck,
  LayoutDashboard,
  Search,
  PackageCheck,
  Users,
  Trash2,
  Eye,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  MapPin,
  X,
  Building2,
  Clock
} from 'lucide-react';

const LOST_STATUS_OPTIONS = ['open', 'matched', 'resolved', 'closed'];
const FOUND_STATUS_OPTIONS = ['available', 'claimed', 'returned'];
const CUSTODY_OPTIONS = [
  'With Finder',
  'Submitted at Department Reception',
  'Submitted at Main Gate Security',
  'Submitted at Library Helpdesk'
];
const ROLE_OPTIONS = ['student', 'faculty', 'staff', 'admin'];

const AdminPortalPage = () => {
  const { user: currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const [stats, setStats] = useState(null);
  const [lostItems, setLostItems] = useState([]);
  const [foundItems, setFoundItems] = useState([]);
  const [users, setUsers] = useState([]);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');

  // Detail modal
  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedItemType, setSelectedItemType] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const fetchAllAdminData = async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, lostRes, foundRes, usersRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/lost-items'),
        api.get('/admin/found-items'),
        api.get('/admin/users')
      ]);

      if (statsRes.data.success) setStats(statsRes.data.stats);
      if (lostRes.data.success) setLostItems(lostRes.data.items);
      if (foundRes.data.success) setFoundItems(foundRes.data.items);
      if (usersRes.data.success) setUsers(usersRes.data.users);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load admin portal data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllAdminData();
  }, []);

  const handleLostStatusChange = async (id, status) => {
    try {
      const res = await api.patch(`/admin/lost-items/${id}`, { status });
      if (res.data.success) {
        setLostItems(prev => prev.map(i => ((i._id || i.id) === id ? res.data.item : i)));
        showToast(`Lost item marked as "${status}".`);
        fetchAllAdminData();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update lost item.');
    }
  };

  const handleDeleteLost = async (id) => {
    if (!window.confirm('Delete this lost item report permanently?')) return;
    try {
      const res = await api.delete(`/admin/lost-items/${id}`);
      if (res.data.success) {
        setLostItems(prev => prev.filter(i => (i._id || i.id) !== id));
        showToast('Lost item deleted.');
        fetchAllAdminData();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete lost item.');
    }
  };

  const handleFoundUpdate = async (id, updates) => {
    try {
      const res = await api.patch(`/admin/found-items/${id}`, updates);
      if (res.data.success) {
        setFoundItems(prev => prev.map(i => ((i._id || i.id) === id ? res.data.item : i)));
        showToast('Found item updated.');
        fetchAllAdminData();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update found item.');
    }
  };

  const handleDeleteFound = async (id) => {
    if (!window.confirm('Delete this found item report permanently?')) return;
    try {
      const res = await api.delete(`/admin/found-items/${id}`);
      if (res.data.success) {
        setFoundItems(prev => prev.filter(i => (i._id || i.id) !== id));
        showToast('Found item deleted.');
        fetchAllAdminData();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete found item.');
    }
  };

  const handleUserRoleChange = async (id, role) => {
    try {
      const res = await api.patch(`/admin/users/${id}/role`, { role });
      if (res.data.success) {
        setUsers(prev => prev.map(u => ((u._id || u.id) === id ? res.data.user : u)));
        showToast(`User role updated to "${role}".`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update user role.');
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Remove this user account permanently?')) return;
    try {
      const res = await api.delete(`/admin/users/${id}`);
      if (res.data.success) {
        setUsers(prev => prev.filter(u => (u._id || u.id) !== id));
        showToast('User removed.');
        fetchAllAdminData();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete user.');
    }
  };

  const filteredLost = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return lostItems.filter(item => {
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      const matchesQuery =
        !q ||
        item.title?.toLowerCase().includes(q) ||
        item.userName?.toLowerCase().includes(q) ||
        item.userEmail?.toLowerCase().includes(q) ||
        item.category?.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [lostItems, searchQuery, statusFilter]);

  const filteredFound = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return foundItems.filter(item => {
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      const matchesQuery =
        !q ||
        item.title?.toLowerCase().includes(q) ||
        item.finderName?.toLowerCase().includes(q) ||
        item.foundLocation?.toLowerCase().includes(q) ||
        item.custodyStatus?.toLowerCase().includes(q) ||
        item.category?.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [foundItems, searchQuery, statusFilter]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return users.filter(u => {
      const matchesRole = roleFilter === 'all' || u.role === roleFilter;
      const matchesQuery =
        !q ||
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.rollNumber?.toLowerCase().includes(q) ||
        u.department?.toLowerCase().includes(q);
      return matchesRole && matchesQuery;
    });
  }, [users, searchQuery, roleFilter]);

  const statusBadge = (status) => {
    const map = {
      open: 'bg-red-100 text-red-700',
      matched: 'bg-amber-100 text-amber-800',
      resolved: 'bg-emerald-100 text-emerald-700',
      closed: 'bg-slate-200 text-slate-700',
      available: 'bg-blue-100 text-blue-700',
      claimed: 'bg-amber-100 text-amber-800',
      returned: 'bg-emerald-100 text-emerald-700'
    };
    return map[status] || 'bg-slate-100 text-slate-700';
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'lost', label: `Lost Items (${lostItems.length})`, icon: Search },
    { id: 'found', label: `Found & Custody (${foundItems.length})`, icon: PackageCheck },
    { id: 'users', label: `Users (${users.length})`, icon: Users }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Admin Header Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 mb-6 shadow-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-l-4 border-[#C4161C]">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#C4161C] flex items-center justify-center shadow">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Chitkara Lost &amp; Found • Admin Portal</h1>
            <p className="text-xs text-slate-300 mt-0.5">
              Campus Desk Moderation, Custody Tracking &amp; User Administration
            </p>
          </div>
        </div>

        <button
          onClick={fetchAllAdminData}
          disabled={loading}
          className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold px-4 py-2 rounded-lg border border-slate-700 transition-colors self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Alerts */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center justify-between text-xs text-red-700 font-medium">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError('')} className="text-red-500 hover:text-red-800">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {toast && (
        <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-2 text-xs text-emerald-700 font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{toast}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Sidebar */}
        <aside className="lg:col-span-3">
          <div className="bg-slate-900 text-slate-200 rounded-2xl p-3 space-y-1 shadow-md">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setSearchQuery('');
                    setStatusFilter('all');
                    setRoleFilter('all');
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-[#C4161C] text-white shadow'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Workspace */}
        <section className="lg:col-span-9 space-y-6">
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && stats && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <div className="text-xs font-semibold text-slate-500">Total Lost</div>
                  <div className="text-2xl font-extrabold text-slate-900 mt-1">{stats.totals.totalLost}</div>
                  <div className="text-[11px] text-red-600 font-medium mt-1">{stats.totals.openLost} open</div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <div className="text-xs font-semibold text-slate-500">Total Found</div>
                  <div className="text-2xl font-extrabold text-slate-900 mt-1">{stats.totals.totalFound}</div>
                  <div className="text-[11px] text-blue-600 font-medium mt-1">{stats.totals.availableFound} available</div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <div className="text-xs font-semibold text-slate-500">Returned / Resolved</div>
                  <div className="text-2xl font-extrabold text-emerald-600 mt-1">
                    {stats.totals.returnedFound + stats.totals.resolvedLost}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    {stats.totals.returnedFound} found • {stats.totals.resolvedLost} lost
                  </div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <div className="text-xs font-semibold text-slate-500">Registered Users</div>
                  <div className="text-2xl font-extrabold text-slate-900 mt-1">{stats.totals.totalUsers}</div>
                  <div className="text-[11px] text-slate-500 mt-1">{stats.totals.totalAdmins} admin(s)</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Custody Breakdown */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                  <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-[#C4161C]" />
                    <span>Found Items by Custody Desk</span>
                  </h3>
                  <div className="space-y-2.5 text-xs">
                    {CUSTODY_OPTIONS.map(loc => {
                      const count = stats.custodyCounts?.[loc] || 0;
                      return (
                        <div key={loc} className="flex items-center justify-between bg-slate-50 px-3 py-2 rounded-lg">
                          <span className="text-slate-700 font-medium">{loc}</span>
                          <span className="font-bold text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">
                            {count}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                  <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#C4161C]" />
                    <span>Recent Campus Reports</span>
                  </h3>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {(stats.recentActivity || []).map(act => (
                      <div key={`${act.type}-${act.id}`} className="flex items-center justify-between text-xs border-b border-slate-100 pb-2">
                        <div className="truncate pr-2">
                          <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold uppercase mr-2 ${
                            act.type === 'lost' ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                          }`}>
                            {act.type}
                          </span>
                          <span className="font-semibold text-slate-800">{act.title}</span>
                          <div className="text-[11px] text-slate-400 mt-0.5">by {act.person}</div>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize ${statusBadge(act.status)}`}>
                          {act.status}
                        </span>
                      </div>
                    ))}
                    {(!stats.recentActivity || stats.recentActivity.length === 0) && (
                      <p className="text-xs text-slate-400">No recent reports yet.</p>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* LOST ITEMS TAB */}
          {activeTab === 'lost' && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row gap-3 justify-between">
                <input
                  type="text"
                  placeholder="Search lost items, student name, email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#C4161C]"
                />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium"
                >
                  <option value="all">All Statuses</option>
                  {LOST_STATUS_OPTIONS.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 uppercase text-[11px] border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">Item</th>
                      <th className="px-4 py-3">Reporter</th>
                      <th className="px-4 py-3">Suspected Locations</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredLost.map(item => {
                      const id = item._id || item.id;
                      return (
                        <tr key={id} className="hover:bg-slate-50">
                          <td className="px-4 py-3">
                            <div className="font-bold text-slate-800">{item.title}</div>
                            <div className="text-[11px] text-slate-500">{item.category} • {item.color}</div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-semibold text-slate-700">{item.userName}</div>
                            <div className="text-[11px] text-slate-500">{item.userEmail}</div>
                          </td>
                          <td className="px-4 py-3 max-w-xs">
                            <div className="text-[11px] text-slate-600 truncate">
                              {(item.suspectedLocations || []).join(', ') || item.primaryLocation}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={item.status}
                              onChange={(e) => handleLostStatusChange(id, e.target.value)}
                              className={`px-2 py-1 rounded-md text-[11px] font-semibold border border-slate-200 ${statusBadge(item.status)}`}
                            >
                              {LOST_STATUS_OPTIONS.map(s => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                            <button
                              onClick={() => { setSelectedItem(item); setSelectedItemType('lost'); }}
                              className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded"
                              title="View details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteLost(id)}
                              className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded"
                              title="Delete item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {filteredLost.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                          No matching lost items found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* FOUND ITEMS & CUSTODY TAB */}
          {activeTab === 'found' && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row gap-3 justify-between">
                <input
                  type="text"
                  placeholder="Search found items, location, custody desk..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#C4161C]"
                />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium"
                >
                  <option value="all">All Statuses</option>
                  {FOUND_STATUS_OPTIONS.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 uppercase text-[11px] border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">Item</th>
                      <th className="px-4 py-3">Found At</th>
                      <th className="px-4 py-3">Custody Desk</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredFound.map(item => {
                      const id = item._id || item.id;
                      return (
                        <tr key={id} className="hover:bg-slate-50">
                          <td className="px-4 py-3">
                            <div className="font-bold text-slate-800">{item.title}</div>
                            <div className="text-[11px] text-slate-500">By {item.finderName} • {item.category}</div>
                          </td>
                          <td className="px-4 py-3 text-slate-600">{item.foundLocation}</td>
                          <td className="px-4 py-3">
                            <select
                              value={item.custodyStatus || 'With Finder'}
                              onChange={(e) => handleFoundUpdate(id, { custodyStatus: e.target.value })}
                              className="bg-slate-50 border border-slate-300 rounded-md px-2 py-1 text-[11px] font-medium text-slate-700"
                            >
                              {CUSTODY_OPTIONS.map(c => (
                                <option key={c} value={c}>{c}</option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={item.status}
                              onChange={(e) => handleFoundUpdate(id, { status: e.target.value })}
                              className={`px-2 py-1 rounded-md text-[11px] font-semibold border border-slate-200 ${statusBadge(item.status)}`}
                            >
                              {FOUND_STATUS_OPTIONS.map(s => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                            <button
                              onClick={() => { setSelectedItem(item); setSelectedItemType('found'); }}
                              className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded"
                              title="View details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteFound(id)}
                              className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded"
                              title="Delete item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {filteredFound.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                          No matching found items.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* USERS TAB */}
          {activeTab === 'users' && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row gap-3 justify-between">
                <input
                  type="text"
                  placeholder="Search by name, roll number, email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#C4161C]"
                />
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium"
                >
                  <option value="all">All Roles</option>
                  {ROLE_OPTIONS.map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 uppercase text-[11px] border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">User</th>
                      <th className="px-4 py-3">Roll No</th>
                      <th className="px-4 py-3">Department</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredUsers.map(u => {
                      const id = u._id || u.id;
                      const isSelf = String(id) === String(currentUser?.id || currentUser?._id);
                      return (
                        <tr key={id} className="hover:bg-slate-50">
                          <td className="px-4 py-3">
                            <div className="font-bold text-slate-800">{u.name}</div>
                            <div className="text-[11px] text-slate-500">{u.email}</div>
                          </td>
                          <td className="px-4 py-3 font-mono text-slate-700">{u.rollNumber}</td>
                          <td className="px-4 py-3 text-slate-600 max-w-xs truncate">{u.department}</td>
                          <td className="px-4 py-3">
                            <select
                              value={u.role}
                              disabled={isSelf}
                              onChange={(e) => handleUserRoleChange(id, e.target.value)}
                              className="bg-slate-50 border border-slate-300 rounded-md px-2 py-1 text-[11px] font-semibold capitalize disabled:opacity-60"
                            >
                              {ROLE_OPTIONS.map(r => (
                                <option key={r} value={r}>{r}</option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              onClick={() => handleDeleteUser(id)}
                              disabled={isSelf}
                              className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded disabled:opacity-30"
                              title={isSelf ? 'Cannot delete your own account' : 'Remove user'}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {filteredUsers.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                          No matching users found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Item Detail Modal */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-200 pb-3 mb-4">
              <div>
                <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase mb-1 ${
                  selectedItemType === 'lost' ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                }`}>
                  {selectedItemType} item
                </span>
                <h3 className="text-lg font-bold text-slate-900">{selectedItem.title}</h3>
              </div>
              <button
                onClick={() => setSelectedItem(null)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {selectedItem.imageUrl && (
              <img
                src={getAssetUrl(selectedItem.imageUrl)}
                alt={selectedItem.title}
                className="w-full h-48 object-cover rounded-xl mb-4 border border-slate-200"
              />
            )}

            <div className="space-y-2.5 text-xs text-slate-700">
              <div><strong>Category:</strong> {selectedItem.category}</div>
              <div><strong>Color / Brand:</strong> {selectedItem.color} {selectedItem.brand ? `• ${selectedItem.brand}` : ''}</div>
              <div><strong>Description:</strong> {selectedItem.description}</div>
              {selectedItemType === 'lost' ? (
                <>
                  <div className="flex items-start gap-1.5">
                    <MapPin className="w-4 h-4 text-[#C4161C] flex-shrink-0 mt-0.5" />
                    <div>
                      <strong>Suspected Locations:</strong> {(selectedItem.suspectedLocations || []).join(', ')}
                    </div>
                  </div>
                  <div><strong>Reporter:</strong> {selectedItem.userName} ({selectedItem.userEmail})</div>
                </>
              ) : (
                <>
                  <div><strong>Found Location:</strong> {selectedItem.foundLocation}</div>
                  <div><strong>Custody Status:</strong> {selectedItem.custodyStatus}</div>
                  <div><strong>Finder:</strong> {selectedItem.finderName} ({selectedItem.finderEmail})</div>
                </>
              )}
              <div><strong>Current Status:</strong> <span className="capitalize font-semibold">{selectedItem.status}</span></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPortalPage;

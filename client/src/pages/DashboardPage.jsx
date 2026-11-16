import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { 
  Search, 
  PlusCircle, 
  PackageCheck, 
  MapPin, 
  Sparkles, 
  ArrowRight, 
  Clock, 
  ShieldAlert, 
  MessageSquare,
  Layers,
  HelpCircle
} from 'lucide-react';

const DashboardPage = ({ setActivePage, setSelectedLostItemForMatch }) => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalLost: 0,
    activeLost: 0,
    totalFound: 0,
    activeFound: 0,
    totalReunited: 0
  });
  const [myLostItems, setMyLostItems] = useState([]);
  const [recentFoundItems, setRecentFoundItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [statsRes, lostRes, foundRes] = await Promise.all([
          api.get('/items/stats'),
          api.get('/items/lost'),
          api.get('/items/found')
        ]);

        if (statsRes.data.success) {
          setStats(statsRes.data.stats);
        }

        if (lostRes.data.success) {
          // Filter items reported by this user or recent
          const currentUserId = user?.id || user?._id;
          const userLost = lostRes.data.items.filter(
            item => item.user === currentUserId || (item.user && item.user._id === currentUserId)
          );
          setMyLostItems(userLost.length > 0 ? userLost : lostRes.data.items.slice(0, 3));
        }

        if (foundRes.data.success) {
          setRecentFoundItems(foundRes.data.items.slice(0, 4));
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* 1. Welcome Banner */}
      <div className="bg-gradient-to-r from-[#C4161C] to-[#8f1015] rounded-2xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        {/* Subtle background crest / shapes */}
        <div className="absolute right-0 bottom-0 translate-x-10 translate-y-10 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider text-red-100 mb-3">
            <span>Chitkara University • Rajpura Campus</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Welcome to Lost and Found Portal
          </h1>

          <p className="mt-2 text-sm sm:text-base text-red-100 leading-relaxed">
            Hello, <span className="font-bold underline decoration-red-300">{user?.name}</span>! Misplaced an item or discovered belongings on campus? Use our smart cross-matching portal to locate and securely claim items across Academic Blocks, Cafeterias, and Hostels.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-red-100/90 font-medium">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-red-300" />
              <span>Campus: NH-64, Rajpura, Patiala</span>
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-red-300" />
              <span>ID Card & Belongings Protection Desk</span>
            </span>
          </div>
        </div>
      </div>

      {/* 2. THE TWO MAIN REQUIRED BOXES: "Have you lost something?" vs "Found something?" */}
      <div>
        <div className="text-center sm:text-left mb-4">
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">
            How can we assist you today?
          </h2>
          <p className="text-xs text-slate-500">
            Choose an action below to register your report on the university campus network.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* BOX 1: HAVE YOU LOST SOMETHING? */}
          <div className="group bg-white rounded-2xl p-6 sm:p-8 border-2 border-red-200 hover:border-[#C4161C] shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-red-50 rounded-bl-full -z-0 group-hover:scale-110 transition-transform"></div>

            <div className="relative z-10">
              <div className="w-14 h-14 rounded-2xl bg-red-100 text-[#C4161C] flex items-center justify-center mb-5 shadow-sm group-hover:scale-105 transition-transform">
                <Search className="w-7 h-7" />
              </div>

              <div className="inline-block bg-red-50 text-[#C4161C] text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider mb-2">
                Missing Belongings
              </div>

              <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                Have you lost something?
              </h3>

              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                Misplaced your belongings on campus? File a report with details like category, description, and <strong className="text-slate-900 font-semibold">up to 3 suspected campus places</strong> you visited (e.g. Edison Block, Square One, Library).
              </p>

              <div className="mt-4 bg-red-50/60 rounded-xl p-3 border border-red-100 text-xs text-red-900 space-y-1">
                <div className="flex items-center gap-1.5 font-bold">
                  <Sparkles className="w-4 h-4 text-[#C4161C]" />
                  <span>Instant Category & Location Matching Engine</span>
                </div>
                <p className="text-[11px] text-red-700">
                  Our system automatically scans all found items and alerts you when a matching item is registered.
                </p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 relative z-10">
              <button
                onClick={() => setActivePage('report-lost')}
                className="w-full bg-[#C4161C] hover:bg-[#961015] active:scale-[0.99] text-white font-bold py-3.5 px-6 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 group-hover:gap-3 text-sm"
              >
                <span>Report Lost Item</span>
                <ArrowRight className="w-4 h-4 transition-transform" />
              </button>
            </div>
          </div>

          {/* BOX 2: FOUND SOMETHING? */}
          <div className="group bg-white rounded-2xl p-6 sm:p-8 border-2 border-emerald-200 hover:border-emerald-600 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-bl-full -z-0 group-hover:scale-110 transition-transform"></div>

            <div className="relative z-10">
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-5 shadow-sm group-hover:scale-105 transition-transform">
                <PlusCircle className="w-7 h-7" />
              </div>

              <div className="inline-block bg-emerald-50 text-emerald-700 text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider mb-2">
                Campus Good Samaritan
              </div>

              <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                Found something?
              </h3>

              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                Discovered someone's ID card, earphones, notebook, bottle, or keys? Submit the found location and category details. You can keep it with you or submit it to the nearest department reception or gate security.
              </p>

              <div className="mt-4 bg-emerald-50/60 rounded-xl p-3 border border-emerald-100 text-xs text-emerald-900 space-y-1">
                <div className="flex items-center gap-1.5 font-bold">
                  <MessageSquare className="w-4 h-4 text-emerald-700" />
                  <span>Direct & Secure Chat with Item Owner</span>
                </div>
                <p className="text-[11px] text-emerald-700">
                  Chat privately with the student who lost it to verify their proof and coordinate a safe handover!
                </p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 relative z-10">
              <button
                onClick={() => setActivePage('report-found')}
                className="w-full bg-emerald-700 hover:bg-emerald-800 active:scale-[0.99] text-white font-bold py-3.5 px-6 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 group-hover:gap-3 text-sm"
              >
                <span>Report Found Item</span>
                <ArrowRight className="w-4 h-4 transition-transform" />
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* 3. Campus Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-red-100 text-[#C4161C] flex items-center justify-center font-bold">
            <Search className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">{stats.activeLost}</div>
            <div className="text-[11px] font-semibold text-slate-500 uppercase">Active Lost Reports</div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
            <PlusCircle className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">{stats.activeFound}</div>
            <div className="text-[11px] font-semibold text-slate-500 uppercase">Found in Custody</div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
            <PackageCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">{stats.totalReunited || 2}</div>
            <div className="text-[11px] font-semibold text-slate-500 uppercase">Reunited Items</div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex items-center gap-3 cursor-pointer hover:bg-slate-50 transition-colors"
          onClick={() => setActivePage('browse')}
        >
          <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-bold">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-900">Explore Catalog</div>
            <div className="text-[11px] text-[#C4161C] font-semibold flex items-center gap-0.5">
              <span>View All Items</span>
              <ArrowRight className="w-3 h-3" />
            </div>
          </div>
        </div>
      </div>

      {/* 4. My Lost Reports & Instant Matches Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Active Lost Reports with 1-Click Match Finder */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                Your Lost Item Reports
              </h3>
              <p className="text-xs text-slate-500">
                Check potential found items matched by category and suspected locations
              </p>
            </div>
            <button
              onClick={() => setActivePage('report-lost')}
              className="text-xs font-bold text-[#C4161C] hover:underline flex items-center gap-1"
            >
              <span>+ New Report</span>
            </button>
          </div>

          {myLostItems.length === 0 ? (
            <div className="text-center py-10 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              <Search className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-xs text-slate-600 font-medium">You haven't reported any lost items yet.</p>
              <button
                onClick={() => setActivePage('report-lost')}
                className="mt-3 text-xs bg-[#C4161C] text-white font-bold py-1.5 px-4 rounded-lg"
              >
                Report Missing Item
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {myLostItems.map((item) => (
                <div
                  key={item.id || item._id}
                  className="p-4 rounded-xl border border-slate-200 hover:border-red-300 hover:bg-red-50/20 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#C4161C] bg-red-100 px-2 py-0.5 rounded">
                        {item.category}
                      </span>
                      <span className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(item.dateLost).toLocaleDateString()}
                      </span>
                    </div>

                    <h4 className="font-bold text-sm text-slate-900">
                      {item.title}
                    </h4>

                    {/* Suspected locations badges */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-[11px] text-slate-500 font-medium">Suspected:</span>
                      {(item.suspectedLocations || []).map((loc, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full border border-slate-200 flex items-center gap-1"
                        >
                          <MapPin className="w-2.5 h-2.5 text-[#C4161C]" />
                          <span>{loc}</span>
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedLostItemForMatch(item);
                      setActivePage('matches');
                    }}
                    className="flex-shrink-0 bg-red-50 hover:bg-[#C4161C] text-[#C4161C] hover:text-white border border-red-200 text-xs font-bold py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>View Matches</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Recently Found Items on Campus */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                Recently Found on Campus
              </h3>
              <p className="text-xs text-slate-500">
                Reported by students & staff at Rajpura
              </p>
            </div>
            <button
              onClick={() => setActivePage('browse')}
              className="text-xs font-bold text-slate-600 hover:text-slate-900 hover:underline"
            >
              See All
            </button>
          </div>

          <div className="space-y-3">
            {recentFoundItems.map((item) => (
              <div
                key={item.id || item._id}
                className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200 transition-all flex items-start gap-3"
              >
                <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0 font-bold">
                  {item.category.includes('Electronics') ? '📱' : item.category.includes('ID') ? '🪪' : '📦'}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                      {item.category.split(' ')[0]}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(item.dateFound).toLocaleDateString()}
                    </span>
                  </div>

                  <h5 className="font-bold text-xs text-slate-900 truncate mt-1">
                    {item.title}
                  </h5>

                  <p className="text-[11px] text-slate-600 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 text-[#C4161C] flex-shrink-0" />
                    <span className="truncate">{item.foundLocation}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};

export default DashboardPage;

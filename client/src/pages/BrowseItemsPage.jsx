import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { ITEM_CATEGORIES } from '../utils/campusLocations';
import { 
  Search, 
  MapPin, 
  Clock, 
  Layers, 
  Sparkles, 
  MessageSquare, 
  CheckCircle,
  Tag,
  Filter
} from 'lucide-react';

const BrowseItemsPage = ({ 
  setActivePage, 
  setSelectedLostItemForMatch, 
  setActiveChatRoom 
}) => {
  const [tab, setTab] = useState('all'); // 'all', 'lost', 'found'
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [lostItems, setLostItems] = useState([]);
  const [foundItems, setFoundItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        setLoading(true);
        const [lostRes, foundRes] = await Promise.all([
          api.get('/items/lost'),
          api.get('/items/found')
        ]);

        if (lostRes.data.success) setLostItems(lostRes.data.items || []);
        if (foundRes.data.success) setFoundItems(foundRes.data.items || []);
      } catch (err) {
        console.error('Error fetching catalog:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCatalog();
  }, []);

  const handleStartChatWithFinder = async (foundItem) => {
    try {
      const res = await api.post('/chats/initiate', {
        foundItemId: foundItem.id || foundItem._id
      });
      if (res.data.success) {
        setActiveChatRoom(res.data.chat);
        setActivePage('chat');
      }
    } catch (err) {
      console.error('Error starting chat:', err);
      alert('Unable to open chat with finder.');
    }
  };

  // Filter items
  const matchesSearch = (item) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    const titleMatch = (item.title || '').toLowerCase().includes(q);
    const descMatch = (item.description || '').toLowerCase().includes(q);
    const locMatch = (item.foundLocation || (item.suspectedLocations || []).join(' ')).toLowerCase().includes(q);
    return titleMatch || descMatch || locMatch;
  };

  const matchesCategory = (item) => {
    if (!selectedCategory) return true;
    return item.category === selectedCategory;
  };

  const filteredLost = lostItems.filter(item => matchesSearch(item) && matchesCategory(item));
  const filteredFound = foundItems.filter(item => matchesSearch(item) && matchesCategory(item));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-[#C4161C] uppercase tracking-wider">
            Campus Inventory Catalog
          </span>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Browse All Lost & Found Items
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time database of reported items across Chitkara University Rajpura Campus.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="inline-flex bg-slate-100 p-1 rounded-xl text-xs font-bold">
          <button
            onClick={() => setTab('all')}
            className={`px-4 py-2 rounded-lg transition-all ${tab === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
          >
            All Items ({lostItems.length + foundItems.length})
          </button>
          <button
            onClick={() => setTab('lost')}
            className={`px-4 py-2 rounded-lg transition-all ${tab === 'lost' ? 'bg-[#C4161C] text-white shadow-sm' : 'text-slate-600 hover:text-[#C4161C]'}`}
          >
            Lost Reports ({lostItems.length})
          </button>
          <button
            onClick={() => setTab('found')}
            className={`px-4 py-2 rounded-lg transition-all ${tab === 'found' ? 'bg-emerald-700 text-white shadow-sm' : 'text-slate-600 hover:text-emerald-700'}`}
          >
            Found in Custody ({foundItems.length})
          </button>
        </div>
      </div>

      {/* Filters Strip */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by keywords, model, Edison, Square One, Library..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C4161C]"
          />
        </div>

        <div className="w-full sm:w-64">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full py-2 px-3 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C4161C] font-medium"
          >
            <option value="">All Categories</option>
            {ITEM_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name.split('(')[0].trim()}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid of Items */}
      {loading ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
          <div className="w-8 h-8 border-4 border-[#C4161C] border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          <span className="text-xs font-bold text-slate-500">Loading catalog...</span>
        </div>
      ) : (
        <div className="space-y-8">
          
          {/* Section: FOUND ITEMS */}
          {(tab === 'all' || tab === 'found') && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
                  <span>Found Items on Campus ({filteredFound.length})</span>
                </h2>
              </div>

              {filteredFound.length === 0 ? (
                <div className="text-center py-8 bg-white rounded-xl border border-slate-200 text-xs text-slate-400">
                  No found items match your filter criteria.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredFound.map((item) => (
                    <div
                      key={item.id || item._id}
                      className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-emerald-500 hover:shadow-md transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                            {item.category.split('&')[0]}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {new Date(item.dateFound).toLocaleDateString()}
                          </span>
                        </div>

                        <h3 className="font-bold text-sm text-slate-900">
                          {item.title}
                        </h3>

                        <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>

                        <div className="mt-3 pt-3 border-t border-slate-100 space-y-1 text-xs text-slate-500">
                          <div className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-[#C4161C] flex-shrink-0" />
                            <span className="truncate"><strong>Found at:</strong> {item.foundLocation}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                            <span><strong>Custody:</strong> {item.custodyStatus}</span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-[11px] text-slate-500">
                          By: <strong className="text-slate-700">{item.finderName || 'Student'}</strong>
                        </span>
                        <button
                          onClick={() => handleStartChatWithFinder(item)}
                          className="bg-emerald-700 hover:bg-emerald-800 active:scale-95 text-white font-bold text-xs py-1.5 px-3 rounded-lg flex items-center gap-1 shadow-sm"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>Chat to Claim</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Section: LOST ITEMS */}
          {(tab === 'all' || tab === 'lost') && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#C4161C]"></span>
                  <span>Active Lost Belongings Reports ({filteredLost.length})</span>
                </h2>
              </div>

              {filteredLost.length === 0 ? (
                <div className="text-center py-8 bg-white rounded-xl border border-slate-200 text-xs text-slate-400">
                  No lost items match your filter criteria.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredLost.map((item) => (
                    <div
                      key={item.id || item._id}
                      className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-red-400 hover:shadow-md transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[11px] font-bold text-[#C4161C] bg-red-50 border border-red-200 px-2 py-0.5 rounded">
                            {item.category.split('&')[0]}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {new Date(item.dateLost).toLocaleDateString()}
                          </span>
                        </div>

                        <h3 className="font-bold text-sm text-slate-900">
                          {item.title}
                        </h3>

                        <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>

                        {/* 3 Suspected locations */}
                        <div className="mt-3 pt-3 border-t border-slate-100">
                          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                            3 Suspected Places:
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {(item.suspectedLocations || []).map((loc, idx) => (
                              <span
                                key={idx}
                                className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full border border-slate-200"
                              >
                                {loc.split('(')[0].trim()}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-[11px] text-slate-500">
                          Owner: <strong className="text-slate-700">{item.userName || 'Student'}</strong>
                        </span>
                        <button
                          onClick={() => {
                            setSelectedLostItemForMatch(item);
                            setActivePage('matches');
                          }}
                          className="bg-red-50 hover:bg-[#C4161C] text-[#C4161C] hover:text-white border border-red-200 font-bold text-xs py-1.5 px-3 rounded-lg flex items-center gap-1 transition-colors"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>View Matches</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      )}

    </div>
  );
};

export default BrowseItemsPage;

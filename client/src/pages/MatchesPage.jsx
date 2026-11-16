import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { 
  Sparkles, 
  MapPin, 
  Clock, 
  MessageSquare, 
  ShieldCheck, 
  AlertCircle, 
  CheckCircle2, 
  ArrowLeft,
  Search,
  Filter
} from 'lucide-react';

const MatchesPage = ({ 
  lostItem, 
  setActivePage, 
  setActiveChatRoom 
}) => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [initiatingChat, setInitiatingChat] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMatches = async () => {
      if (!lostItem) return;
      try {
        setLoading(true);
        const itemId = lostItem.id || lostItem._id;
        const res = await api.get(`/items/lost/${itemId}/matches`);
        if (res.data.success) {
          setMatches(res.data.matches || []);
        }
      } catch (err) {
        console.error('Error fetching matches:', err);
        setError('Failed to compute live matches. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchMatches();
  }, [lostItem]);

  const handleStartChat = async (foundItem) => {
    setInitiatingChat(true);
    try {
      const foundItemId = foundItem.id || foundItem._id;
      const lostItemId = lostItem ? (lostItem.id || lostItem._id) : null;

      const res = await api.post('/chats/initiate', {
        foundItemId,
        lostItemId
      });

      if (res.data.success) {
        setActiveChatRoom(res.data.chat);
        setActivePage('chat');
      }
    } catch (err) {
      console.error('Failed to initiate chat:', err);
      alert('Could not open chat room. Please check connection.');
    } finally {
      setInitiatingChat(false);
    }
  };

  if (!lostItem) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <AlertCircle className="w-12 h-12 text-[#C4161C] mx-auto mb-3" />
        <h2 className="text-xl font-bold text-slate-800">No Lost Item Selected</h2>
        <p className="text-xs text-slate-500 mt-1 mb-4">Please select a lost item from your dashboard or file a new report.</p>
        <button
          onClick={() => setActivePage('dashboard')}
          className="bg-[#C4161C] text-white text-xs font-bold py-2 px-5 rounded-lg"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setActivePage('dashboard')}
          className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#C4161C] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>
        <span className="text-xs bg-red-100 text-[#C4161C] font-bold px-3 py-1 rounded-full flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Category & Multi-Location Match Engine</span>
        </span>
      </div>

      {/* Your Lost Item Query Summary Card */}
      <div className="bg-white rounded-2xl p-6 border-2 border-red-200 shadow-sm relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[11px] font-extrabold uppercase tracking-wider bg-[#C4161C] text-white px-2 py-0.5 rounded">
                Your Lost Query
              </span>
              <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                {lostItem.category}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {lostItem.title}
            </h1>

            <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
              {lostItem.description}
            </p>

            {/* Suspected locations badges */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-700">Your 3 Suspected Places:</span>
              {(lostItem.suspectedLocations || []).map((loc, idx) => (
                <span
                  key={idx}
                  className="text-xs bg-red-50 text-[#C4161C] border border-red-200 font-semibold px-2.5 py-1 rounded-lg flex items-center gap-1"
                >
                  <MapPin className="w-3 h-3 text-[#C4161C]" />
                  <span>{loc}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="sm:text-right flex-shrink-0 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
            <div className="text-slate-500 font-medium">Color: <span className="text-slate-900 font-bold">{lostItem.color}</span></div>
            <div className="text-slate-500 font-medium mt-0.5">Date Lost: <span className="text-slate-900 font-bold">{new Date(lostItem.dateLost).toLocaleDateString()}</span></div>
          </div>
        </div>
      </div>

      {/* Matches Header */}
      <div className="flex items-center justify-between pt-2">
        <div>
          <h2 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span>Matching Found Items on Campus</span>
            <span className="text-xs font-bold bg-[#C4161C] text-white px-2 py-0.5 rounded-full">
              {matches.length}
            </span>
          </h2>
          <p className="text-xs text-slate-500">
            Filtered by exact category <span className="font-semibold text-slate-700">({lostItem.category})</span> and ranked by location and detail match
          </p>
        </div>
      </div>

      {/* Matches List */}
      {loading ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
          <div className="w-10 h-10 border-4 border-[#C4161C] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs font-bold text-slate-600">Cross-matching against Chitkara campus found database...</p>
        </div>
      ) : matches.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-300 p-8 space-y-3">
          <Search className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">
            No Matching Found Items in this Category Yet
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            No items matching category <strong>"{lostItem.category}"</strong> have been handed in or reported yet. Your lost report remains active and will automatically alert you when a match is found.
          </p>
          <button
            onClick={() => setActivePage('browse')}
            className="text-xs font-bold text-[#C4161C] hover:underline pt-2 block mx-auto"
          >
            Browse all campus found items anyway →
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {matches.map(({ foundItem, matchScore, matchReasons, isLocationMatch, matchedLocation }) => (
            <div
              key={foundItem.id || foundItem._id}
              className={`bg-white rounded-2xl p-6 border-2 transition-all shadow-sm hover:shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6 ${
                isLocationMatch ? 'border-emerald-300 bg-emerald-50/10' : 'border-slate-200'
              }`}
            >
              {/* Left Details */}
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {/* Match Score Badge */}
                  <span className={`text-xs font-black px-2.5 py-1 rounded-md flex items-center gap-1 shadow-sm ${
                    matchScore >= 80 
                      ? 'bg-emerald-600 text-white' 
                      : matchScore >= 60 
                      ? 'bg-amber-500 text-white' 
                      : 'bg-slate-700 text-white'
                  }`}>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{matchScore}% Match</span>
                  </span>

                  {isLocationMatch && (
                    <span className="text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 px-2.5 py-1 rounded-md flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Found at Suspected Location: {matchedLocation}</span>
                    </span>
                  )}

                  <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                    Custody: {foundItem.custodyStatus || 'With Finder'}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-900">
                  {foundItem.title}
                </h3>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {foundItem.description}
                </p>

                {/* Match criteria breakdown pills */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[11px] font-bold text-slate-400">Match Evidence:</span>
                  {matchReasons.map((reason, idx) => (
                    <span
                      key={idx}
                      className="text-[11px] font-medium bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full border border-slate-200"
                    >
                      ✓ {reason}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#C4161C]" />
                    <span>Found At: <strong className="text-slate-800">{foundItem.foundLocation}</strong></span>
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>Date: <strong className="text-slate-800">{new Date(foundItem.dateFound).toLocaleDateString()}</strong></span>
                  </span>
                  <span>Finder: <strong className="text-slate-800">{foundItem.finderName || 'Student'}</strong></span>
                </div>
              </div>

              {/* Right Action: CHAT WITH FINDER */}
              <div className="flex-shrink-0 flex flex-col items-stretch sm:items-end justify-center gap-2">
                <button
                  onClick={() => handleStartChat(foundItem)}
                  disabled={initiatingChat}
                  className="bg-[#C4161C] hover:bg-[#961015] active:scale-95 text-white font-bold py-3 px-6 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Chat with Finder</span>
                </button>
                <span className="text-[10px] text-slate-400 text-center sm:text-right">
                  Safe Chitkara 1-on-1 verified chat
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default MatchesPage;

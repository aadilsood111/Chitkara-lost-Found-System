import React, { useState } from 'react';
import api from '../utils/api';
import { CHITKARA_LOCATIONS, ITEM_CATEGORIES, COMMON_COLORS } from '../utils/campusLocations';
import { 
  PlusCircle, 
  MapPin, 
  Calendar, 
  Clock, 
  Upload, 
  AlertCircle, 
  CheckCircle, 
  ArrowRight, 
  ShieldCheck,
  Tag
} from 'lucide-react';

const ReportFoundPage = ({ setActivePage }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Form Fields
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(ITEM_CATEGORIES[0].id);
  const [foundLocation, setFoundLocation] = useState(CHITKARA_LOCATIONS[7].name); // Square One
  const [color, setColor] = useState('Black');
  const [brand, setBrand] = useState('');
  const [dateFound, setDateFound] = useState(new Date().toISOString().split('T')[0]);
  const [approxTime, setApproxTime] = useState('01:30 PM');
  const [custodyStatus, setCustodyStatus] = useState('With Finder');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [aiNotice, setAiNotice] = useState('');

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setAiNotice('');
    }
  };

  const handleAiAutoFill = async () => {
    if (!imageFile) return;
    setAiAnalyzing(true);
    setAiNotice('');
    setError('');

    try {
      const formData = new FormData();
      formData.append('image', imageFile);

      const res = await api.post('/ai/analyze-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.success && res.data.analysis) {
        const { title: aiTitle, category: aiCat, color: aiCol, brand: aiBrand, description: aiDesc } = res.data.analysis;
        if (aiTitle) setTitle(aiTitle);
        if (aiCat) setCategory(aiCat);
        if (aiCol) setColor(aiCol);
        if (aiBrand) setBrand(aiBrand);
        if (aiDesc) setDescription(aiDesc);

        setAiNotice(`✨ AI Vision Extracted: ${aiCat} • ${aiCol}${aiBrand ? ' • ' + aiBrand : ''}`);
      }
    } catch (err) {
      console.error('AI Auto-Fill error:', err);
      setError('AI Vision analysis was unable to parse this image.');
    } finally {
      setAiAnalyzing(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!foundLocation || !title || !description) {
      setError('Please fill in all required fields.');
      return;
    }

    setLoading(true);

    try {
      let uploadedImageUrl = '';
      if (imageFile) {
        const formData = new FormData();
        formData.append('image', imageFile);
        try {
          const uploadRes = await api.post('/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
          });
          if (uploadRes.data.success) {
            uploadedImageUrl = uploadRes.data.imageUrl;
          }
        } catch (uploadErr) {
          console.warn('Image upload failed, continuing without image:', uploadErr);
        }
      }

      const payload = {
        title,
        category,
        foundLocation,
        color,
        brand,
        dateFound,
        approxTime,
        custodyStatus,
        description,
        imageUrl: uploadedImageUrl
      };

      const res = await api.post('/items/found', payload);

      if (res.data.success) {
        setSuccess(true);
        setTimeout(() => {
          setActivePage('browse');
        }, 2000);
      } else {
        setError(res.data.message || 'Failed to submit found report.');
      }
    } catch (err) {
      console.error('Found item submission error:', err);
      setError(err.response?.data?.message || 'Server error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
            <PlusCircle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
              Found Belongings Form
            </span>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Report a Found Item
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Thank you for helping our campus community! Register where and when you found it.
            </p>
          </div>
        </div>

        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-700 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>Found item report published successfully! Redirecting to catalog...</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Section 1: Item Details */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2 flex items-center gap-2">
            <Tag className="w-4 h-4 text-emerald-700" />
            <span>1. Found Item Information</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg py-2.5 px-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600 font-semibold"
              >
                {ITEM_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Item Title / Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Casio Scientific Calculator / Black Leather Wallet"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg py-2.5 px-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Primary Color *
              </label>
              <select
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg py-2.5 px-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                {COMMON_COLORS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Brand / Make
              </label>
              <input
                type="text"
                placeholder="e.g. Casio, Boat, Fastrack, Chitkara"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg py-2.5 px-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Date Found *
              </label>
              <input
                type="date"
                required
                value={dateFound}
                onChange={(e) => setDateFound(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg py-2 px-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Location & Current Custody */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-emerald-700" />
            <span>2. Found Location & Custody Status</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Campus Location Where Found *
              </label>
              <input
                list="campus-locations-list-found"
                required
                placeholder="Select block or type specific room / floor"
                value={foundLocation}
                onChange={(e) => setFoundLocation(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg py-2.5 px-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
              <datalist id="campus-locations-list-found">
                {CHITKARA_LOCATIONS.map((loc, idx) => (
                  <option key={idx} value={loc.name} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Where is the item currently kept?
              </label>
              <select
                value={custodyStatus}
                onChange={(e) => setCustodyStatus(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg py-2.5 px-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                <option value="With Finder">With Me (Finder) - Will handover directly</option>
                <option value="Submitted at Department Reception">Submitted at Department Reception (Edison / Galileo)</option>
                <option value="Submitted at Main Gate Security">Submitted at Main Gate Security Guard Cabin</option>
                <option value="Submitted at Library Helpdesk">Submitted at Curie Block Library Helpdesk</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Description of the Item (Do not reveal secret details/passcodes) *
            </label>
            <textarea
              required
              rows={3}
              placeholder="e.g. Found on table near Subway in Square One. Good condition. Please describe the wallpaper or stickers to claim."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg p-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          {/* Photo upload & AI Vision */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700">
                Upload Item Photo & AI Vision Inspector
              </label>
              {imageFile && (
                <button
                  type="button"
                  onClick={handleAiAutoFill}
                  disabled={aiAnalyzing}
                  className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 transition-all shadow-sm"
                >
                  <Sparkles className={`w-3.5 h-3.5 text-emerald-700 ${aiAnalyzing ? 'animate-spin' : ''}`} />
                  <span>{aiAnalyzing ? 'Analyzing Image...' : '✨ AI Auto-Detect Details'}</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <label className="cursor-pointer bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 font-semibold px-4 py-2.5 rounded-lg text-xs flex items-center gap-2 transition-colors">
                <Upload className="w-4 h-4" />
                <span>{imageFile ? 'Change Photo' : 'Choose Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>

              {imagePreview && (
                <div className="flex items-center gap-3">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-12 h-12 rounded-lg object-cover border border-slate-300 shadow-sm"
                  />
                  {!aiNotice && (
                    <button
                      type="button"
                      onClick={handleAiAutoFill}
                      disabled={aiAnalyzing}
                      className="text-xs font-bold text-emerald-800 hover:underline flex items-center gap-1"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Click to Auto-Fill form with AI Vision</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {aiNotice && (
              <div className="mt-3 p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-700 flex-shrink-0" />
                <span>{aiNotice}</span>
              </div>
            )}
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => setActivePage('dashboard')}
            className="px-5 py-3 rounded-xl border border-slate-300 text-slate-600 font-bold text-xs hover:bg-slate-100 transition-colors"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading || success}
            className="bg-emerald-700 hover:bg-emerald-800 active:scale-[0.99] text-white font-bold py-3.5 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center gap-2 text-sm disabled:opacity-50"
          >
            <CheckCircle className="w-4 h-4" />
            <span>{loading ? 'Submitting Found Report...' : 'Publish Found Item'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </form>
    </div>
  );
};

export default ReportFoundPage;

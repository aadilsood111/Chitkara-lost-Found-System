import React, { useState } from 'react';
import api from '../utils/api';
import { CHITKARA_LOCATIONS, ITEM_CATEGORIES, COMMON_COLORS } from '../utils/campusLocations';
import { 
  Search, 
  MapPin, 
  Calendar, 
  Clock, 
  Palette, 
  Upload, 
  AlertCircle, 
  CheckCircle, 
  ArrowRight, 
  FileText,
  Tag,
  Sparkles
} from 'lucide-react';

const ReportLostPage = ({ setActivePage, setSelectedLostItemForMatch }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form Fields
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(ITEM_CATEGORIES[0].id);
  const [brand, setBrand] = useState('');
  const [color, setColor] = useState('Black');
  const [dateLost, setDateLost] = useState(new Date().toISOString().split('T')[0]);
  const [approxTime, setApproxTime] = useState('11:00 AM');
  const [description, setDescription] = useState('');
  const [uniqueIdentifyingMarks, setUniqueIdentifyingMarks] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [aiNotice, setAiNotice] = useState('');

  // The 3 Suspected Locations required by user
  const [location1, setLocation1] = useState(CHITKARA_LOCATIONS[0].name);
  const [location2, setLocation2] = useState(CHITKARA_LOCATIONS[7].name); // Square One Cafeteria
  const [location3, setLocation3] = useState(CHITKARA_LOCATIONS[3].name); // Central Library

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setAiNotice('');
    }
  };

  // AI Vision Auto-Detect & Describe (Not a chatbot - pure computer vision analysis!)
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
        const { title: aiTitle, category: aiCat, color: aiCol, brand: aiBrand, description: aiDesc, uniqueMarks: aiMarks } = res.data.analysis;
        if (aiTitle) setTitle(aiTitle);
        if (aiCat) setCategory(aiCat);
        if (aiCol) setColor(aiCol);
        if (aiBrand) setBrand(aiBrand);
        if (aiDesc) setDescription(aiDesc);
        if (aiMarks && aiMarks !== 'None visible') setUniqueIdentifyingMarks(aiMarks);

        setAiNotice(`✨ AI Vision Extracted: ${aiCat} • ${aiCol}${aiBrand ? ' • ' + aiBrand : ''} (${res.data.aiProvider || 'Gemini Vision'})`);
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

    // Ensure at least 1 suspected location is given
    const suspectedLocations = [location1, location2, location3].filter(
      loc => loc && loc.trim().length > 0
    );

    if (suspectedLocations.length === 0) {
      setError('Please provide at least one suspected location where you lost the item.');
      return;
    }

    setLoading(true);

    try {
      let uploadedImageUrl = '';

      // Upload image via Multer if selected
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
          console.warn('Image upload failed, continuing with report:', uploadErr);
        }
      }

      // Submit Lost Item Report
      const payload = {
        title,
        category,
        brand,
        color,
        dateLost,
        approxTime,
        description,
        uniqueIdentifyingMarks,
        suspectedLocations,
        imageUrl: uploadedImageUrl
      };

      const res = await api.post('/items/lost', payload);

      if (res.data.success) {
        // As per prompt requirement: immediately see all found items of this category & matches!
        setSelectedLostItemForMatch(res.data.item);
        setActivePage('matches');
      } else {
        setError(res.data.message || 'Failed to submit report.');
      }
    } catch (err) {
      console.error('Submission error:', err);
      setError(err.response?.data?.message || 'Server error occurred while submitting.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-red-100 text-[#C4161C] flex items-center justify-center font-bold">
            <Search className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-[#C4161C] uppercase tracking-wider">
              Lost Belongings Form
            </span>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Report a Lost Item
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Specify item details and <span className="font-semibold text-slate-700">up to 3 campus locations</span> you suspect you visited.
            </p>
          </div>
        </div>

        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Section 1: Basic Information */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2 flex items-center gap-2">
            <Tag className="w-4 h-4 text-[#C4161C]" />
            <span>1. Item Details</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg py-2.5 px-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C4161C] font-semibold"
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
                placeholder="e.g. Apple AirPods Pro / CUIET ID Card"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg py-2.5 px-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C4161C]"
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
                className="w-full bg-slate-50 border border-slate-300 rounded-lg py-2.5 px-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C4161C]"
              >
                {COMMON_COLORS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Brand / Manufacturer (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Apple, Casio, Dell, Fastrack"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg py-2.5 px-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C4161C]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Approximate Date Lost *
              </label>
              <input
                type="date"
                required
                value={dateLost}
                onChange={(e) => setDateLost(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg py-2 px-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C4161C]"
              />
            </div>
          </div>
        </div>

        {/* Section 2: 3 Suspected Locations (CORE USER REQUIREMENT) */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-2">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#C4161C]" />
              <span>2. 3 Places You Think You Lost It On Campus *</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Enter the three locations where you spent time before noticing it was missing. Our algorithm cross-matches these against all found items!
            </p>
          </div>

          <div className="space-y-4">
            {/* Suspected Location 1 */}
            <div className="bg-red-50/50 p-4 rounded-xl border border-red-100">
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-red-900 flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-[#C4161C] text-white text-[11px] font-bold flex items-center justify-center">1</span>
                  <span>Suspected Location #1 (Highest Probability) *</span>
                </label>
                <span className="text-[10px] font-semibold text-[#C4161C] bg-red-100 px-2 py-0.5 rounded">Primary Area</span>
              </div>
              <input
                list="campus-locations-list"
                required
                placeholder="Choose from Chitkara campus blocks or type custom location"
                value={location1}
                onChange={(e) => setLocation1(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-lg py-2.5 px-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C4161C]"
              />
            </div>

            {/* Suspected Location 2 */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-slate-700 text-white text-[11px] font-bold flex items-center justify-center">2</span>
                  <span>Suspected Location #2 (Medium Probability)</span>
                </label>
                <span className="text-[10px] font-semibold text-slate-600 bg-slate-200 px-2 py-0.5 rounded">Secondary Area</span>
              </div>
              <input
                list="campus-locations-list"
                placeholder="e.g. Square One Cafeteria or Edison Block"
                value={location2}
                onChange={(e) => setLocation2(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-lg py-2.5 px-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C4161C]"
              />
            </div>

            {/* Suspected Location 3 */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-slate-700 text-white text-[11px] font-bold flex items-center justify-center">3</span>
                  <span>Suspected Location #3 (Transit / Alternate Area)</span>
                </label>
                <span className="text-[10px] font-semibold text-slate-600 bg-slate-200 px-2 py-0.5 rounded">Alternative</span>
              </div>
              <input
                list="campus-locations-list"
                placeholder="e.g. Central Library, Bus Bay, or Badminton Court"
                value={location3}
                onChange={(e) => setLocation3(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-lg py-2.5 px-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C4161C]"
              />
            </div>

            {/* Datalist for automatic campus block autocomplete */}
            <datalist id="campus-locations-list">
              {CHITKARA_LOCATIONS.map((loc, idx) => (
                <option key={idx} value={loc.name}>
                  {loc.category}
                </option>
              ))}
            </datalist>
          </div>
        </div>

        {/* Section 3: Detailed Description & Verification Marks */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2 flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#C4161C]" />
            <span>3. Description & Identifying Details</span>
          </h2>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              General Description *
            </label>
            <textarea
              required
              rows={3}
              placeholder="Describe where you last had it, when you noticed it missing, case type, condition..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg p-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C4161C]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Unique Identifying Marks / Security Verification (Crucial for Finder Verification)
            </label>
            <input
              type="text"
              placeholder="e.g. Sticker of Naruto on back, scratched near power button, blue keychain, wallpaper..."
              value={uniqueIdentifyingMarks}
              onChange={(e) => setUniqueIdentifyingMarks(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg py-2.5 px-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C4161C]"
            />
            <span className="text-[11px] text-slate-400 mt-1 block">
              The finder will ask you about these marks in the live chat to verify that you are the rightful owner.
            </span>
          </div>

          {/* Photo upload & AI Auto-Fill */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700">
                Upload Photo & AI Vision Inspector
              </label>
              {imageFile && (
                <button
                  type="button"
                  onClick={handleAiAutoFill}
                  disabled={aiAnalyzing}
                  className="bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 text-[11px] font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 transition-all shadow-sm"
                >
                  <Sparkles className={`w-3.5 h-3.5 text-purple-600 ${aiAnalyzing ? 'animate-spin' : ''}`} />
                  <span>{aiAnalyzing ? 'Analyzing Image...' : '✨ AI Auto-Detect Details'}</span>
                </button>
              )}
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-4">
              <label className="cursor-pointer bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 font-semibold px-4 py-2.5 rounded-lg text-xs flex items-center gap-2 transition-colors">
                <Upload className="w-4 h-4" />
                <span>{imageFile ? 'Change Photo' : 'Select Image'}</span>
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
                      className="text-xs font-bold text-purple-700 hover:underline flex items-center gap-1"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Click to Auto-Fill form with AI Vision</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {aiNotice && (
              <div className="mt-3 p-2.5 bg-purple-50 border border-purple-200 rounded-xl text-xs font-bold text-purple-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-600 flex-shrink-0" />
                <span>{aiNotice}</span>
              </div>
            )}
          </div>
        </div>

        {/* Submit Button */}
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
            disabled={loading}
            className="bg-[#C4161C] hover:bg-[#961015] active:scale-[0.99] text-white font-bold py-3.5 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center gap-2 text-sm disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            <span>{loading ? 'Registering & Finding Matches...' : 'Submit & Find Matches'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </form>

    </div>
  );
};

export default ReportLostPage;

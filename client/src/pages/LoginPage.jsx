import React, { useState } from 'react';
import ChitkaraLogo from '../components/ChitkaraLogo';
import { useAuth } from '../context/AuthContext';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
  AlertCircle,
  CheckCircle2,
  GraduationCap,
  Sparkles,
  ShieldCheck,
  KeyRound,
  ArrowLeft,
  RefreshCw
} from 'lucide-react';

const CHITKARA_EMAIL_REGEX = /^[^\s@]+@([a-z0-9-]+\.)*chitkara\.edu\.in$/i;

const isValidChitkaraEmail = (email) => CHITKARA_EMAIL_REGEX.test(String(email || '').trim());

const LoginPage = () => {
  const { login, verifyOtp, resendOtp, register } = useAuth();
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Login Step 1 states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedInstitute, setSelectedInstitute] = useState('CUIET');
  const [selectedSession, setSelectedSession] = useState('2025-2026');

  // Login Step 2 (OTP) states
  const [otpStep, setOtpStep] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpEmail, setOtpEmail] = useState('');
  const [otpSessionToken, setOtpSessionToken] = useState('');
  const [resending, setResending] = useState(false);

  // Register form fields
  const [regData, setRegData] = useState({
    name: '',
    rollNumber: '',
    email: '',
    department: 'CUIET - Computer Science & Engineering',
    phoneNumber: '',
    password: ''
  });

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const trimmedEmail = email.trim().toLowerCase();
    if (!isValidChitkaraEmail(trimmedEmail)) {
      setError('Please enter a valid Chitkara email ID ending with .chitkara.edu.in (e.g. name@chitkara.edu.in).');
      return;
    }

    setLoading(true);
    try {
      const res = await login(trimmedEmail, password);
      if (res.success && res.otpRequired) {
        setOtpEmail(res.email || trimmedEmail);
        setOtpSessionToken(res.otpSessionToken || '');
        setOtp('');
        setOtpStep(true);
        setSuccessMsg(res.message || `OTP sent to ${trimmedEmail}`);
      } else {
        setError(res.message || 'Login failed. Please check your credentials.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to connect to university server.');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const cleanOtp = otp.trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      setError('Please enter the 6-digit numeric OTP sent to your Chitkara email.');
      return;
    }

    setLoading(true);
    try {
      const res = await verifyOtp(otpEmail, cleanOtp);
      if (!res.success) {
        setError(res.message || 'Invalid or expired OTP.');
      } else {
        setSuccessMsg(res.message || 'OTP verified! Signing you in...');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'OTP verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setError('');
    setSuccessMsg('');
    setResending(true);
    try {
      const res = await resendOtp(otpSessionToken);
      if (res.success) {
        setSuccessMsg(res.message || `A new OTP has been sent to ${otpEmail}.`);
      } else {
        setError(res.message || 'Could not resend OTP.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend OTP.');
    } finally {
      setResending(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!isValidChitkaraEmail(regData.email)) {
      setError('Please use a valid Chitkara University email ending with .chitkara.edu.in.');
      return;
    }

    setLoading(true);
    try {
      const res = await register(regData);
      if (!res.success) {
        setError(res.message || 'Registration failed.');
      } else {
        setSuccessMsg(res.message || 'Account created! Welcome email sent.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const resetToLoginStep1 = () => {
    setOtpStep(false);
    setOtp('');
    setOtpSessionToken('');
    setError('');
    setSuccessMsg('');
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-between">
      {/* Official Top Bar */}
      <div className="bg-[#C4161C] text-white py-2 px-6 shadow-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-white p-1 flex flex-col justify-between">
              <div className="w-full h-1 bg-[#C4161C] rounded-sm"></div>
              <div className="w-3/4 h-1 bg-[#C4161C] rounded-sm"></div>
              <div className="w-1/2 h-1 bg-[#C4161C] rounded-sm"></div>
            </div>
            <div>
              <span className="font-extrabold tracking-wide text-sm sm:text-base">CHITKARA UNIVERSITY</span>
              <span className="text-xs text-red-200 ml-2 hidden sm:inline">• Chalkpad ERP & Campus Services</span>
            </div>
          </div>
          <div className="text-xs font-semibold bg-red-900/60 px-3 py-1 rounded-full border border-red-400/40">
            Lost &amp; Found System
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">

          {/* Left Hero Panel (Chitkara Red Branding) */}
          <div className="lg:col-span-5 bg-gradient-to-br from-[#C4161C] via-[#ab1318] to-[#7f0d11] p-8 text-white flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -right-16 -top-16 w-52 h-52 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
            <div className="absolute -left-16 -bottom-16 w-52 h-52 bg-black/20 rounded-full blur-2xl pointer-events-none"></div>

            <div className="relative z-10">
              <ChitkaraLogo light={true} size="lg" />

              <div className="mt-8">
                <div className="inline-block bg-white/20 backdrop-blur-sm text-red-100 text-xs px-2.5 py-1 rounded-full font-semibold uppercase tracking-wider mb-2">
                  Campus Community Network
                </div>
                <h2 className="text-2xl font-bold leading-tight">
                  Lost &amp; Found Digital Desk
                </h2>
                <p className="mt-2 text-xs text-red-100 leading-relaxed">
                  Welcome to the unified lost and found tracking platform for Chitkara University, Punjab Campus. Misplaced your ID card, earphones, or bag? Register with your official university email to cross-match and safely recover items.
                </p>
              </div>

              <div className="mt-6 space-y-2 text-xs">
                <div className="flex items-center gap-2 bg-black/20 rounded-lg p-2.5">
                  <GraduationCap className="w-4 h-4 text-red-200 flex-shrink-0" />
                  <span>Official .chitkara.edu.in Email Verification</span>
                </div>
                <div className="flex items-center gap-2 bg-black/20 rounded-lg p-2.5">
                  <ShieldCheck className="w-4 h-4 text-red-200 flex-shrink-0" />
                  <span>2-Step Email OTP Protected Sign In</span>
                </div>
                <div className="flex items-center gap-2 bg-black/20 rounded-lg p-2.5">
                  <Sparkles className="w-4 h-4 text-red-200 flex-shrink-0" />
                  <span>Smart 3-Suspected-Locations Match Engine</span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-white/20 relative z-10 text-[11px] text-red-100">
              Only verified Chitkara University students &amp; staff with an active <span className="font-bold text-white">.chitkara.edu.in</span> email can access this portal.
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">

            {/* Header / Tabs */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-6">
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  {isRegisterMode
                    ? 'New Student Registration'
                    : otpStep
                    ? 'Verify Email OTP'
                    : 'Student Portal Sign In'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isRegisterMode
                    ? 'Register using your official .chitkara.edu.in email'
                    : otpStep
                    ? `Enter the 6-digit code sent to ${otpEmail}`
                    : 'Sign in with your Chitkara email, password, and OTP'}
                </p>
              </div>

              {!otpStep && (
                <button
                  type="button"
                  onClick={() => {
                    setIsRegisterMode(!isRegisterMode);
                    setError('');
                    setSuccessMsg('');
                  }}
                  className="text-xs font-semibold text-[#C4161C] hover:text-[#961015] hover:underline"
                >
                  {isRegisterMode ? 'Already registered? Sign In' : 'New student? Register'}
                </button>
              )}
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-xs text-red-700 font-medium">
                <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Success Message */}
            {successMsg && (
              <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-2 text-xs text-emerald-700 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* LOGIN STEP 2: OTP VERIFICATION */}
            {!isRegisterMode && otpStep ? (
              <form onSubmit={handleOtpSubmit} className="space-y-4">
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600">
                  A 6-digit One-Time Password has been sent to <strong className="text-slate-900">{otpEmail}</strong>. It expires in 5 minutes.
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Enter 6-Digit OTP
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <KeyRound className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      autoFocus
                      placeholder="••••••"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-center tracking-[0.5em] font-bold text-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C4161C] focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || otp.length !== 6}
                  className="w-full bg-[#C4161C] hover:bg-[#961015] active:scale-[0.99] text-white font-bold py-2.5 px-4 rounded-lg shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{loading ? 'Verifying OTP...' : 'Verify OTP & Sign In'}</span>
                </button>

                <div className="flex items-center justify-between pt-2 text-xs">
                  <button
                    type="button"
                    onClick={resetToLoginStep1}
                    className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 font-medium"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Change Email</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={resending}
                    className="inline-flex items-center gap-1 text-[#C4161C] hover:text-[#961015] font-semibold disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`} />
                    <span>{resending ? 'Sending...' : 'Resend OTP'}</span>
                  </button>
                </div>
              </form>
            ) : !isRegisterMode ? (
              /* LOGIN STEP 1: CHITKARA EMAIL + PASSWORD */
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Institute
                    </label>
                    <select
                      value={selectedInstitute}
                      onChange={(e) => setSelectedInstitute(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg text-xs py-2 px-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C4161C] focus:bg-white transition-all font-medium"
                    >
                      <option value="CUIET">CUIET (Engineering &amp; Tech)</option>
                      <option value="CSL">CSL (Chitkara School of Languages)</option>
                      <option value="CCP">CCP (Pharmacy)</option>
                      <option value="CBS">CBS (Business School)</option>
                      <option value="CSH">CSH (Health Sciences)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Academic Session
                    </label>
                    <select
                      value={selectedSession}
                      onChange={(e) => setSelectedSession(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg text-xs py-2 px-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C4161C] focus:bg-white transition-all font-medium"
                    >
                      <option value="2025-2026">Session 2025-2026</option>
                      <option value="2026-2027">Session 2026-2027</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Chitkara Email ID *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      type="email"
                      required
                      placeholder="e.g. student@chitkara.edu.in"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C4161C] focus:bg-white transition-all"
                    />
                  </div>
                  <span className="text-[11px] text-slate-400 mt-0.5 block">
                    Must end with .chitkara.edu.in
                  </span>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-700">
                      Password *
                    </label>
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-9 pr-10 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C4161C] focus:bg-white transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 bg-[#C4161C] hover:bg-[#961015] active:scale-[0.99] text-white font-bold py-2.5 px-4 rounded-lg shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{loading ? 'Checking Credentials & Sending OTP...' : 'Continue & Send OTP'}</span>
                </button>

                <div className="pt-2 text-center text-[11px] text-slate-500">
                  <span>Protected by Chitkara University Network Security. An OTP will be sent to your email.</span>
                </div>
              </form>
            ) : (
              /* REGISTRATION FORM */
              <form onSubmit={handleRegisterSubmit} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Full Student Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Aadil Sood"
                      value={regData.name}
                      onChange={(e) => setRegData({ ...regData, name: e.target.value })}
                      className="w-full py-2 px-3 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C4161C]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Roll Number *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 2410991204"
                      value={regData.rollNumber}
                      onChange={(e) => setRegData({ ...regData, rollNumber: e.target.value })}
                      className="w-full py-2 px-3 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C4161C]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Chitkara Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. student@chitkara.edu.in"
                      value={regData.email}
                      onChange={(e) => setRegData({ ...regData, email: e.target.value })}
                      className="w-full py-2 px-3 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C4161C]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Phone / WhatsApp Number
                    </label>
                    <input
                      type="tel"
                      placeholder="e.g. 9000000001"
                      value={regData.phoneNumber}
                      onChange={(e) => setRegData({ ...regData, phoneNumber: e.target.value })}
                      className="w-full py-2 px-3 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C4161C]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Department &amp; Branch
                  </label>
                  <select
                    value={regData.department}
                    onChange={(e) => setRegData({ ...regData, department: e.target.value })}
                    className="w-full py-2 px-3 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C4161C]"
                  >
                    <option value="CUIET - Computer Science & Engineering">CUIET - Computer Science &amp; Engineering</option>
                    <option value="CUIET - AI & Machine Learning">CUIET - AI &amp; Machine Learning</option>
                    <option value="CUIET - Software Engineering">CUIET - Software Engineering</option>
                    <option value="CUIET - Electronics & Communication">CUIET - Electronics &amp; Communication</option>
                    <option value="Chitkara Business School (CBS)">Chitkara Business School (CBS)</option>
                    <option value="Chitkara College of Pharmacy (CCP)">Chitkara College of Pharmacy (CCP)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Set Portal Password *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Create a strong password (min 6 chars)"
                    value={regData.password}
                    onChange={(e) => setRegData({ ...regData, password: e.target.value })}
                    className="w-full py-2 px-3 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C4161C]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-3 bg-[#C4161C] hover:bg-[#961015] text-white font-bold py-2.5 px-4 rounded-lg shadow-md transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{loading ? 'Creating Account...' : 'Complete Student Registration'}</span>
                </button>
              </form>
            )}

          </div>

        </div>
      </div>

      {/* Official Institutional Footer */}
      <div className="bg-slate-900 text-slate-400 py-3 px-6 text-center text-xs border-t border-slate-800">
        <span>Chitkara University, Punjab Campus • Chandigarh-Patiala National Highway (NH-64), Rajpura, Punjab - 140401</span>
      </div>
    </div>
  );
};

export default LoginPage;

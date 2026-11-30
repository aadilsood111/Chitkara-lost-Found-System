import React, { useState } from 'react';
import ChitkaraLogo from '../components/ChitkaraLogo';
import { useAuth } from '../context/AuthContext';
import { 
  Lock, 
  User, 
  Mail, 
  Phone, 
  Building2, 
  Eye, 
  EyeOff, 
  LogIn, 
  UserPlus, 
  AlertCircle,
  CheckCircle2,
  GraduationCap,
  Sparkles,
  KeyRound,
  ShieldCheck,
  Send,
  Timer
} from 'lucide-react';

const LoginPage = () => {
  const { login, register, sendOtp, verifyOtpLogin } = useAuth();
  
  // Navigation tabs: 'password', 'otp', 'register'
  const [activeTab, setActiveTab] = useState('password');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Password Login state
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [selectedInstitute, setSelectedInstitute] = useState('CUIET');
  const [selectedSession, setSelectedSession] = useState('2025-2026');

  // OTP Login state
  const [otpIdentifier, setOtpIdentifier] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpTargetEmail, setOtpTargetEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [devPreviewOtp, setDevPreviewOtp] = useState('');
  const [resendCountdown, setResendCountdown] = useState(0);

  // Register form fields
  const [regData, setRegData] = useState({
    name: '',
    rollNumber: '',
    email: '',
    department: 'CUIET - Computer Science & Engineering',
    phoneNumber: '',
    password: ''
  });

  // Countdown timer for OTP
  React.useEffect(() => {
    let timer;
    if (resendCountdown > 0) {
      timer = setInterval(() => setResendCountdown(prev => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [resendCountdown]);

  // Handle Standard Password Login
  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await login(identifier, password);
      if (!res.success) {
        setError(res.message || 'Login failed. Please check your credentials.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to connect to university server.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Send OTP
  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const res = await sendOtp(otpIdentifier, 'login');
      if (res.success) {
        setOtpSent(true);
        setOtpTargetEmail(res.email);
        setSuccessMsg(res.message);
        if (res.devPreviewOtp) {
          setDevPreviewOtp(res.devPreviewOtp);
        }
        setResendCountdown(60);
      } else {
        setError(res.message || 'Failed to send OTP.');
      }
    } catch (err) {
      setError('Error dispatching OTP to email.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Verify OTP Login
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await verifyOtpLogin(otpTargetEmail, otpCode);
      if (!res.success) {
        setError(res.message || 'OTP verification failed.');
      }
    } catch (err) {
      setError('Unable to verify OTP.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Register
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const res = await register(regData);
      if (!res.success) {
        setError(res.message || 'Registration failed.');
      } else {
        setSuccessMsg('Account created successfully! Welcome email dispatched.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration error occurred.');
    } finally {
      setLoading(false);
    }
  };

  // Quick fill Admin credentials
  const fillAdminCredentials = () => {
    setActiveTab('password');
    setIdentifier('admin@chitkara.edu.in');
    setPassword('1234567890');
    setError('');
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
              <span className="text-xs text-red-200 ml-2 hidden sm:inline">• Chalkpad ERP & Student Support</span>
            </div>
          </div>
          <div className="text-xs font-semibold bg-red-900/60 px-3 py-1 rounded-full border border-red-400/40">
            Lost & Found Desk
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
                  Official Campus Portal
                </div>
                <h2 className="text-2xl font-bold leading-tight">
                  Lost & Found Digital Network
                </h2>
                <p className="mt-2 text-xs text-red-100 leading-relaxed">
                  Unified lost belongings and item recovery desk for Chitkara University Punjab Campus. Log in using your registered credentials or secure Email OTP.
                </p>
              </div>

              {/* Campus Highlights */}
              <div className="mt-6 space-y-2.5 text-xs">
                <div className="flex items-center gap-2.5 bg-black/25 rounded-xl p-3 border border-white/10">
                  <KeyRound className="w-4 h-4 text-red-200 flex-shrink-0" />
                  <span>Secure 6-Digit Email OTP Login</span>
                </div>
                <div className="flex items-center gap-2.5 bg-black/25 rounded-xl p-3 border border-white/10">
                  <Sparkles className="w-4 h-4 text-red-200 flex-shrink-0" />
                  <span>AI Vision Photo Auto-Fill & Description</span>
                </div>
                <div className="flex items-center gap-2.5 bg-black/25 rounded-xl p-3 border border-white/10">
                  <ShieldCheck className="w-4 h-4 text-red-200 flex-shrink-0" />
                  <span>Dedicated Administrator Moderation Desk</span>
                </div>
              </div>
            </div>

            {/* Quick Administrator Access Chip */}
            <div className="mt-8 pt-4 border-t border-white/20 relative z-10">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-red-200 uppercase tracking-wider">
                  Admin Portal Access
                </span>
                <span className="text-[10px] bg-red-950/70 text-red-200 px-2 py-0.5 rounded-full border border-red-400/30">
                  Restricted
                </span>
              </div>
              <button
                type="button"
                onClick={fillAdminCredentials}
                className="w-full bg-black/30 hover:bg-black/50 text-white text-left p-2.5 rounded-xl border border-white/20 transition-all text-xs flex items-center justify-between group"
              >
                <div>
                  <div className="font-bold text-[11px] text-white">Fill Admin Credentials</div>
                  <div className="text-[10px] text-red-200">admin@chitkara.edu.in</div>
                </div>
                <span className="text-[11px] font-bold text-red-300 group-hover:text-white transition-colors">
                  Fill ➔
                </span>
              </button>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
            
            {/* Tabs Selector: Password Login, OTP Login, Register */}
            <div className="flex items-center border-b border-slate-200 mb-6 space-x-1 sm:space-x-2">
              <button
                type="button"
                onClick={() => { setActiveTab('password'); setError(''); setSuccessMsg(''); }}
                className={`pb-2.5 px-3 text-xs sm:text-sm font-bold border-b-2 transition-all ${
                  activeTab === 'password'
                    ? 'border-[#C4161C] text-[#C4161C]'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                Password Login
              </button>
              
              <button
                type="button"
                onClick={() => { setActiveTab('otp'); setError(''); setSuccessMsg(''); }}
                className={`pb-2.5 px-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-1.5 ${
                  activeTab === 'otp'
                    ? 'border-[#C4161C] text-[#C4161C]'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>OTP Login</span>
              </button>

              <button
                type="button"
                onClick={() => { setActiveTab('register'); setError(''); setSuccessMsg(''); }}
                className={`pb-2.5 px-3 text-xs sm:text-sm font-bold border-b-2 transition-all ${
                  activeTab === 'register'
                    ? 'border-[#C4161C] text-[#C4161C]'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                Register
              </button>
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

            {/* TAB 1: STANDARD PASSWORD / ADMIN LOGIN */}
            {activeTab === 'password' && (
              <form onSubmit={handlePasswordLogin} className="space-y-4">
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
                      <option value="CUIET">CUIET (Engineering & Tech)</option>
                      <option value="CSL">CSL (Languages)</option>
                      <option value="CCP">CCP (Pharmacy)</option>
                      <option value="CBS">CBS (Business School)</option>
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
                    University Roll Number or Email
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <User className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 241099xxxx or admin@chitkara.edu.in"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C4161C] focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-700">
                      Password
                    </label>
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Enter password"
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
                  <span>{loading ? 'Authenticating...' : 'Sign In with Password'}</span>
                </button>
              </form>
            )}

            {/* TAB 2: EMAIL OTP LOGIN */}
            {activeTab === 'otp' && (
              <div className="space-y-4">
                {!otpSent ? (
                  <form onSubmit={handleSendOtp} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Student Roll Number or Registered Email
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                          <Mail className="w-4 h-4" />
                        </div>
                        <input
                          type="text"
                          required
                          placeholder="e.g. 241099xxxx or name@chitkara.edu.in"
                          value={otpIdentifier}
                          onChange={(e) => setOtpIdentifier(e.target.value)}
                          className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C4161C]"
                        />
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1">
                        A secure 6-digit One-Time Password will be dispatched to your university inbox.
                      </p>
                    </div>

                    <button
                      type="submit"
                      disabled={loading || !otpIdentifier.trim()}
                      className="w-full bg-[#C4161C] hover:bg-[#961015] text-white font-bold py-2.5 px-4 rounded-lg shadow-md transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                    >
                      <Send className="w-4 h-4" />
                      <span>{loading ? 'Sending OTP...' : 'Send 6-Digit OTP'}</span>
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOtp} className="space-y-4">
                    <div className="bg-red-50 p-3 rounded-xl border border-red-200 text-xs text-red-900">
                      <div>OTP sent to: <strong>{otpTargetEmail}</strong></div>
                      {devPreviewOtp && (
                        <div className="mt-1 font-mono text-[11px] text-[#C4161C] bg-white px-2 py-1 rounded border border-red-200">
                          ⚡ Dev Preview Code: <strong>{devPreviewOtp}</strong>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Enter 6-Digit OTP Code
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={6}
                        placeholder="• • • • • •"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                        className="w-full text-center tracking-[12px] font-black text-2xl py-2.5 bg-slate-50 border-2 border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#C4161C] focus:border-[#C4161C]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading || otpCode.length !== 6}
                      className="w-full bg-[#C4161C] hover:bg-[#961015] text-white font-bold py-2.5 px-4 rounded-lg shadow-md transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>{loading ? 'Verifying...' : 'Verify OTP & Enter Portal'}</span>
                    </button>

                    <div className="flex items-center justify-between text-xs pt-1">
                      <button
                        type="button"
                        onClick={() => setOtpSent(false)}
                        className="text-slate-500 hover:text-slate-800"
                      >
                        ← Change Email
                      </button>

                      {resendCountdown > 0 ? (
                        <span className="text-slate-400 flex items-center gap-1">
                          <Timer className="w-3.5 h-3.5" />
                          <span>Resend in {resendCountdown}s</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={handleSendOtp}
                          className="font-bold text-[#C4161C] hover:underline"
                        >
                          Resend OTP
                        </button>
                      )}
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* TAB 3: REGISTRATION */}
            {activeTab === 'register' && (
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
                      placeholder="e.g. 2410991201"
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
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      placeholder="e.g. 9876543210"
                      value={regData.phoneNumber}
                      onChange={(e) => setRegData({ ...regData, phoneNumber: e.target.value })}
                      className="w-full py-2 px-3 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C4161C]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Department & Branch
                  </label>
                  <select
                    value={regData.department}
                    onChange={(e) => setRegData({ ...regData, department: e.target.value })}
                    className="w-full py-2 px-3 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C4161C]"
                  >
                    <option value="CUIET - Computer Science & Engineering">CUIET - Computer Science & Engineering</option>
                    <option value="CUIET - AI & Machine Learning">CUIET - AI & Machine Learning</option>
                    <option value="CUIET - Software Engineering">CUIET - Software Engineering</option>
                    <option value="CUIET - Electronics & Communication">CUIET - Electronics & Communication</option>
                    <option value="Chitkara Business School (CBS)">Chitkara Business School (CBS)</option>
                    <option value="Chitkara College of Pharmacy (CCP)">Chitkara College of Pharmacy (CCP)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Set Password *
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Create your portal password"
                    value={regData.password}
                    onChange={(e) => setRegData({ ...regData, password: e.target.value })}
                    className="w-full py-2 px-3 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C4161C]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 bg-[#C4161C] hover:bg-[#961015] text-white font-bold py-2.5 px-4 rounded-lg shadow-md transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{loading ? 'Creating Profile...' : 'Register & Receive Welcome Email'}</span>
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

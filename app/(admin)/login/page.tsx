import React, { useState, useEffect } from 'react';
import { 
  signInWithEmailAndPassword, 
  sendPasswordResetEmail,
  signOut
} from 'firebase/auth';
import { auth } from '@/src/lib/firebase';
import { Mail, Lock, Eye, EyeOff, ShieldAlert, CheckCircle, ArrowRight, Loader2 } from 'lucide-react';

interface LoginPageProps {
  onLoginSuccess: () => void;
  onNavigateToHome?: () => void;
  initialError?: string | null;
}

const ALLOWED_ADMINS = ["admin@topzero.com", "topzerosourcing@gmail.com"];

export default function AdminLoginPage({ onLoginSuccess, onNavigateToHome, initialError }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Custom Toast State
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  
  // Password Reset State
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [isResetLoading, setIsResetLoading] = useState(false);

  // Load remembered email and initialError
  useEffect(() => {
    const rememberedEmail = localStorage.getItem('topzero_admin_remembered_email');
    if (rememberedEmail) {
      setEmail(rememberedEmail);
      setRememberMe(true);
    }
    if (initialError) {
      showToast('error', initialError);
    }
  }, [initialError]);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast(null);
    }, 5000);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      showToast('error', 'Please fill in all fields.');
      return;
    }

    setIsLoading(true);
    try {
      // 1. Authenticate with Firebase
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. Authorization check
      if (!user.email || !ALLOWED_ADMINS.includes(user.email.toLowerCase())) {
        // Sign out unauthorized users immediately
        await signOut(auth);
        showToast('error', 'Access Denied: You are not authorized to access the admin portal.');
        setIsLoading(false);
        return;
      }

      // 3. Handle remember me
      if (rememberMe) {
        localStorage.setItem('topzero_admin_remembered_email', email);
      } else {
        localStorage.removeItem('topzero_admin_remembered_email');
      }

      showToast('success', 'Authentication successful. Redirecting...');
      setTimeout(() => {
        onLoginSuccess();
      }, 1000);

    } catch (error: any) {
      console.error("Admin Login Error:", error);
      let errMsg = "Invalid email or password.";
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
        errMsg = "Invalid email or password credentials.";
      } else if (error.code === 'auth/too-many-requests') {
        errMsg = "Too many failed attempts. This account is temporarily locked.";
      } else if (error.message) {
        errMsg = error.message;
      }
      showToast('error', errMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail) {
      showToast('error', 'Please enter your email address.');
      return;
    }

    if (!ALLOWED_ADMINS.includes(resetEmail.toLowerCase())) {
      showToast('error', 'Reset failed: Unauthorized administrator email.');
      return;
    }

    setIsResetLoading(true);
    try {
      await sendPasswordResetEmail(auth, resetEmail);
      showToast('success', 'Password reset email dispatched successfully.');
      setShowResetModal(false);
      setResetEmail('');
    } catch (error: any) {
      console.error("Password reset error:", error);
      showToast('error', error.message || 'Failed to dispatch password reset email.');
    } finally {
      setIsResetLoading(false);
    }
  };

  return (
    <div id="admin-login-page" className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100 relative overflow-hidden px-4 font-sans">
      
      {/* Dynamic Ambient Background Graphics */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-30" />
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl animate-pulse" />

      {/* Main Container */}
      <div className="w-full max-w-md relative z-10 space-y-8">
        
        {/* Top Branding Header */}
        <div className="text-center space-y-3">
          <div 
            onClick={onNavigateToHome}
            className="inline-flex items-center gap-2.5 cursor-pointer hover:opacity-80 transition-opacity"
          >
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center font-black text-white text-lg tracking-tight shadow-lg shadow-blue-500/20">
              TZ
            </div>
            <span className="font-extrabold text-2xl tracking-tight uppercase">
              TopZero <span className="text-xs text-blue-500 font-mono font-medium lowercase tracking-widest block text-left">sourcing admin</span>
            </span>
          </div>
          <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
            Authorized administrator portal access only. All actions are logged and audited.
          </p>
        </div>

        {/* Card Frame */}
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-8 shadow-2xl">
          <form onSubmit={handleLogin} className="space-y-6">
            
            {/* Email Field */}
            <div className="space-y-2 text-left">
              <label htmlFor="email" className="text-xs font-semibold tracking-wider text-slate-300 font-mono uppercase block">
                Administrator Email
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
                  <Mail size={18} />
                </span>
                <input
                  id="email"
                  type="email"
                  placeholder="admin@topzero.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-sm py-3 pl-12 pr-4 rounded-xl transition-all placeholder:text-slate-600 outline-none"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-2 text-left">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-xs font-semibold tracking-wider text-slate-300 font-mono uppercase block">
                  Security Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowResetModal(true)}
                  className="text-xs text-blue-500 hover:text-blue-400 font-medium transition-colors cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
                  <Lock size={18} />
                </span>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-sm py-3 pl-12 pr-12 rounded-xl transition-all placeholder:text-slate-600 outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 cursor-pointer"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center text-left">
              <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-800 bg-slate-950 text-blue-600 focus:ring-blue-500 focus:ring-offset-slate-900 w-4 h-4"
                />
                Remember my workspace email
              </label>
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white font-bold text-sm py-3.5 px-4 rounded-xl shadow-lg shadow-blue-600/10 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Verifying Credentials...
                </>
              ) : (
                <>
                  Authenticate Access
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Back Link */}
        <div className="text-center">
          <button
            onClick={onNavigateToHome}
            className="text-xs text-slate-500 hover:text-slate-400 transition-colors cursor-pointer"
          >
            ← Return to Landing Site
          </button>
        </div>
      </div>

      {/* Floating Toast Notification */}
      {toast && (
        <div 
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl border shadow-2xl animate-slide-up ${
            toast.type === 'success' 
              ? 'bg-slate-900 border-emerald-500/30 text-emerald-400' 
              : 'bg-slate-900 border-rose-500/30 text-rose-400'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle size={20} className="text-emerald-500 shrink-0" />
          ) : (
            <ShieldAlert size={20} className="text-rose-500 shrink-0" />
          )}
          <span className="text-xs font-medium">{toast.message}</span>
        </div>
      )}

      {/* Reset Password Modal */}
      {showResetModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-sm relative shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2 text-left">Password Reset</h3>
            <p className="text-xs text-slate-400 mb-6 text-left leading-relaxed">
              Enter your registered administrator email. A temporary reset link will be dispatched to your inbox.
            </p>
            <form onSubmit={handlePasswordReset} className="space-y-4 text-left">
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">
                  Administrator Email
                </label>
                <input
                  type="email"
                  placeholder="admin@topzero.com"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 text-sm py-2.5 px-3 rounded-lg outline-none text-white"
                  required
                />
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowResetModal(false)}
                  className="px-4 py-2 text-xs text-slate-400 hover:text-white font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isResetLoading}
                  className="bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  {isResetLoading && <Loader2 size={12} className="animate-spin" />}
                  Dispatch Link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

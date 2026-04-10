import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User, ArrowRight, ShieldCheck, Fingerprint } from 'lucide-react';

export default function Login() {
  const { logInWithEmail, signUpWithEmail, logInWithGoogle, logInAsGuest } = useAuth();
  const navigate = useNavigate();

  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleAuthError = (err) => {
    console.error(err);
    if (err.code === 'auth/invalid-credential') {
      setError('Incorrect email or password.');
    } else if (err.code === 'auth/email-already-in-use') {
      setError('An account with this email already exists.');
    } else if (err.code === 'auth/weak-password') {
      setError('Password should be at least 6 characters.');
    } else {
      setError('An unexpected error occurred. Please try again.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }
    
    setError(null);
    setLoading(true);
    
    try {
      if (isSignUp) {
        await signUpWithEmail(email, password);
      } else {
        await logInWithEmail(email, password);
      }
      navigate('/app');
    } catch (err) {
      handleAuthError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    try {
      setError(null);
      await logInWithGoogle();
      navigate('/app');
    } catch (err) {
      if (err.code !== 'auth/popup-closed-by-user') {
        handleAuthError(err);
      }
    }
  };

  const handleGuest = async () => {
    try {
      setError(null);
      setLoading(true);
      await logInAsGuest();
      navigate('/app');
    } catch (err) {
      handleAuthError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex text-slate-800 dark:text-slate-200 selection:bg-primary-200 dark:selection:bg-primary-800">
      
      {/* Left panel - Decorative / Wellness theme */}
      <div className="hidden lg:flex flex-1 relative bg-gradient-to-br from-calm-400 via-primary-500 to-lavender-600 overflow-hidden isolate">
        <div className="absolute inset-0 bg-black/10 mix-blend-overlay"></div>
        {/* Abstract shapes */}
        <div className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -right-40 w-[800px] h-[800px] bg-white/20 rounded-full blur-3xl"></div>
        
        <div className="relative z-10 w-full flex flex-col justify-between p-16 h-full">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="Heaven" className="w-12 h-12 object-contain drop-shadow-md" />
            <span className="text-white font-bold tracking-wide text-xl">Heaven</span>
          </div>
          
          <div className="max-w-xl">
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
              A peaceful space for your mind.
            </h1>
            <p className="text-white/80 text-xl font-light max-w-md leading-relaxed">
              Track your emotional landscape, find patterns in your energy, and practice guided therapeutic journaling.
            </p>
          </div>
          
          <div className="flex items-center gap-4 text-white/70 text-sm font-medium">
            <ShieldCheck className="w-5 h-5" />
            <span>Secure, encrypted, and designed for privacy.</span>
          </div>
        </div>
      </div>

      {/* Right panel - Form */}
      <div className="flex-1 flex flex-col justify-center px-8 sm:px-16 lg:px-24 bg-white dark:bg-slate-900 border-l border-slate-100 dark:border-slate-800 relative z-10">
        
        <div className="w-full max-w-sm mx-auto">
          {/* Mobile Header (only visible on small screens) */}
          <div className="lg:hidden flex items-center gap-3 mb-10">
            <img src="/logo.png" alt="Heaven" className="w-12 h-12 object-contain drop-shadow-md" />
            <span className="text-slate-800 dark:text-white font-bold tracking-wide text-xl">Heaven</span>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
              {isSignUp ? 'Create your account' : 'Welcome back'}
            </h2>
            <p className="text-slate-500 dark:text-slate-400">
              {isSignUp ? 'Start your journey to better mental health today.' : 'Please enter your details to sign in.'}
            </p>
          </div>

          {/* Social / Guest Logins */}
          <div className="space-y-3 mb-8">
            <button
              onClick={handleGoogle}
              className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors font-medium text-slate-700 dark:text-slate-300"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Continue with Google
            </button>
            <button
              onClick={handleGuest}
              className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors font-medium text-slate-700 dark:text-slate-300"
            >
              <Fingerprint className="w-5 h-5 text-slate-500" />
              Try Demo Account (Anonymous)
            </button>
          </div>

          <div className="relative flex items-center py-2 mb-6">
            <div className="flex-grow border-t border-slate-200 dark:border-slate-700"></div>
            <span className="flex-shrink-0 mx-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Or continue with email</span>
            <div className="flex-grow border-t border-slate-200 dark:border-slate-700"></div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            
            <AnimatePresence>
              {error && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 text-sm rounded-lg">
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-5 h-5" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="input-field pl-10 py-3 w-full"
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="input-field pl-10 py-3 w-full"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 mt-4 flex items-center justify-center gap-2 group"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  {isSignUp ? 'Create Account' : 'Sign In'}
                  <ArrowRight className="w-4 h-4 opacity-70 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-600 dark:text-slate-400">
            {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              type="button"
              onClick={() => { setIsSignUp(!isSignUp); setError(null); }}
              className="font-semibold text-primary-600 dark:text-primary-400 hover:underline"
            >
              {isSignUp ? 'Log In' : 'Sign Up'}
            </button>
          </p>
          
        </div>
      </div>
    </div>
  );
}

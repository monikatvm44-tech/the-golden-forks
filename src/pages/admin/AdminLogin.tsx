
import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff, LockKeyhole, Mail, ArrowLeft, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';

export default function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (!supabase) {
      setError('Supabase is not configured.');
      return;
    }

    setLoading(true);

    try {
      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });

      if (loginError) throw loginError;

      if (!data.user) {
        throw new Error('Unable to verify your account.');
      }

      // Verify admin authorization on the server.
      const { data: isAdmin, error: adminError } =
        await supabase.rpc('is_admin');

      if (adminError) throw adminError;

      if (!isAdmin) {
        await supabase.auth.signOut();
        throw new Error('You do not have admin access.');
      }

      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Login failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F5EF] flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-[#8A7655] hover:text-[#B08D57] mb-8 transition-colors"
        >
          <ArrowLeft size={16} />
          Back to website
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-white rounded-3xl border border-[#E9DFCE] shadow-[0_20px_60px_rgba(100,75,35,0.08)] p-8 sm:p-10"
        >
          <div className="text-center mb-9">
            <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-[#F5EBDD] flex items-center justify-center">
              <ShieldCheck size={30} className="text-[#A68145]" />
            </div>

            <p className="text-xs tracking-[0.3em] uppercase text-[#A68145] mb-3">
              The Golden Fork
            </p>

            <h1 className="text-3xl font-serif text-[#30291F] mb-2">
              Admin Portal
            </h1>

            <p className="text-sm text-[#918575]">
              Sign in to manage your restaurant.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-[#514638] mb-2">
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A99A85]"
                />

                <input
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="w-full h-12 pl-11 pr-4 rounded-xl border border-[#E8DFD2] bg-[#FDFCF9] text-[#30291F] outline-none focus:border-[#B08D57] focus:ring-2 focus:ring-[#B08D57]/10 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#514638] mb-2">
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A99A85]"
                />

                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full h-12 pl-11 pr-12 rounded-xl border border-[#E8DFD2] bg-[#FDFCF9] text-[#30291F] outline-none focus:border-[#B08D57] focus:ring-2 focus:ring-[#B08D57]/10 transition-all"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#A99A85] hover:text-[#8A7655]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl bg-red-50 border border-red-100 p-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-[#A68145] hover:bg-[#8D6C39] text-white font-medium tracking-wide transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? 'Signing in...' : 'Sign In to Dashboard'}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-[#EEE7DC] text-center">
            <p className="text-xs text-[#A59A8A]">
              <LockKeyhole size={12} className="inline mr-1" />
              Secure administrator access
            </p>
          </div>
        </motion.div>

        <p className="text-center text-xs text-[#A59A8A] mt-6">
          © {new Date().getFullYear()} The Golden Fork. All rights reserved.
        </p>
      </div>
    </div>
  );
}

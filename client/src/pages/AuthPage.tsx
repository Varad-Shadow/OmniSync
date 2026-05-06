import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@apollo/client';
import { REGISTER_USER, LOGIN_USER } from '../graphql/queries';
import { useAuth } from '../App';

// ─────────────────────────────────────────────────────────────
// Strict types for mutation results
// ─────────────────────────────────────────────────────────────
interface AuthPayload {
  token: string;
  user: { id: string; username: string };
}

interface RegisterData {
  registerUser: AuthPayload;
}

interface RegisterVars {
  input: { username: string; password: string };
}

interface LoginData {
  loginUser: AuthPayload;
}

interface LoginVars {
  input: { username: string; password: string };
}

// ─────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────
export default function AuthPage(): React.JSX.Element {
  const { setToken } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const [registerUser, { loading: registerLoading }] = useMutation<RegisterData, RegisterVars>(REGISTER_USER);
  const [loginUser,    { loading: loginLoading    }] = useMutation<LoginData, LoginVars>(LOGIN_USER);

  const loading = registerLoading || loginLoading;

  const handleSubmit = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setFormError(null);

      if (!username.trim() || !password.trim()) {
        setFormError('Username and password are required.');
        return;
      }

      if (mode === 'register') {
        if (password !== confirmPassword) {
          setFormError('Passwords do not match.');
          return;
        }
        if (password.length < 8) {
          setFormError('Password must be at least 8 characters.');
          return;
        }

        try {
          const { data } = await registerUser({ variables: { input: { username: username.trim(), password } } });
          if (data?.registerUser.token) {
            setToken(data.registerUser.token);
            void navigate('/dashboard');
          }
        } catch (err: unknown) {
          setFormError(err instanceof Error ? err.message : 'Registration failed.');
        }
      } else {
        try {
          const { data } = await loginUser({ variables: { input: { username: username.trim(), password } } });
          if (data?.loginUser.token) {
            setToken(data.loginUser.token);
            void navigate('/dashboard');
          }
        } catch (err: unknown) {
          setFormError(err instanceof Error ? err.message : 'Login failed.');
        }
      }
    },
    [username, password, confirmPassword, mode, registerUser, loginUser, setToken, navigate]
  );

  return (
    <div className="flex items-center justify-center min-h-[75vh] px-4">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="
          w-full max-w-md p-8 sm:p-10 rounded-3xl
          bg-white/50 border-white/40 dark:bg-black/40 dark:border-white/10
          backdrop-blur-2xl shadow-[0_8px_32px_rgba(0,0,0,0.1)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.06)]
        "
      >
        {/* Header */}
        <div className="text-center mb-8">
          <h1 
            className="text-3xl font-extrabold bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent mb-2 tracking-tight" 
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            {mode === 'login' ? 'Welcome back' : 'Create account'}
          </h1>
          <p className="text-sm text-neutral-600 dark:text-slate-400">
            {mode === 'login' ? 'Sign in with your username' : 'Register with a username — no email needed'}
          </p>
        </div>

        {/* Mode Tabs */}
        <div className="flex bg-white/40 border border-white/20 dark:bg-black/40 dark:border-white/10 rounded-2xl p-1 mb-8 gap-1 shadow-inner dark:shadow-none">
          {(['login', 'register'] as const).map((m) => (
            <button
              key={m}
              onClick={() => { setMode(m); setFormError(null); }}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                mode === m
                  ? 'bg-indigo-600 dark:bg-violet-600 text-white shadow-md shadow-indigo-500/20 dark:shadow-violet-500/25'
                  : 'text-neutral-600 dark:text-slate-400 hover:text-neutral-900 dark:hover:text-white hover:bg-white/40 dark:hover:bg-white/[0.04]'
              }`}
            >
              {m === 'login' ? 'Sign In' : 'Register'}
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5" noValidate>
          <div>
            <label className="block text-xs font-semibold mb-2 tracking-widest uppercase text-neutral-700 dark:text-slate-400">
              Username
            </label>
            <input
              id="auth-username"
              type="text"
              className="w-full px-4 py-3.5 rounded-xl bg-white/50 border border-white/40 dark:bg-black/40 dark:border-white/10 text-neutral-900 dark:text-white placeholder-neutral-500 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 dark:focus:border-violet-500 focus:ring-1 focus:ring-indigo-500 dark:focus:ring-violet-500 transition-all duration-200 shadow-inner dark:shadow-none"
              placeholder="your_username"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              minLength={3}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-2 tracking-widest uppercase text-neutral-700 dark:text-slate-400">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              className="w-full px-4 py-3.5 rounded-xl bg-white/50 border border-white/40 dark:bg-black/40 dark:border-white/10 text-neutral-900 dark:text-white placeholder-neutral-500 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 dark:focus:border-violet-500 focus:ring-1 focus:ring-indigo-500 dark:focus:ring-violet-500 transition-all duration-200 shadow-inner dark:shadow-none"
              placeholder="••••••••"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
            />
          </div>

          <AnimatePresence>
            {mode === 'register' && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="pt-5">
                  <label className="block text-xs font-semibold mb-2 tracking-widest uppercase text-neutral-700 dark:text-slate-400">
                    Confirm Password
                  </label>
                  <input
                    id="auth-confirm-password"
                    type="password"
                    className="w-full px-4 py-3.5 rounded-xl bg-white/50 border border-white/40 dark:bg-black/40 dark:border-white/10 text-neutral-900 dark:text-white placeholder-neutral-500 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 dark:focus:border-violet-500 focus:ring-1 focus:ring-indigo-500 dark:focus:ring-violet-500 transition-all duration-200 shadow-inner dark:shadow-none"
                    placeholder="••••••••"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {formError && (
            <motion.p
              initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
              className="text-sm font-medium text-red-600 dark:text-red-400 bg-red-100/50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl px-4 py-3"
            >
              {formError}
            </motion.p>
          )}

          <button
            id="auth-submit"
            type="submit"
            disabled={loading}
            className="w-full py-4 mt-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-600 dark:to-purple-600 text-white font-bold tracking-wide shadow-[0_4px_16px_rgba(79,70,229,0.3)] dark:shadow-[0_0_24px_rgba(124,58,237,0.4)] hover:shadow-[0_6px_24px_rgba(79,70,229,0.4)] dark:hover:shadow-[0_0_36px_rgba(124,58,237,0.6)] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
          >
            {loading ? 'Processing…' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

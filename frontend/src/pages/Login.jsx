import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, AlertCircle, Eye, EyeOff } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    if (!email || !password) return setLocalError('Please fill in all fields.');

    try {
      const loggedInUser = await login(email, password);
      if (loggedInUser.role === 'admin') navigate('/admin');
      else if (loggedInUser.role === 'owner') navigate('/owner-dashboard');
      else navigate('/vehicles');
    } catch (err) {
      setLocalError(err.message || 'Invalid credentials. Please try again.');
    }
  };

  const fillCredentials = (emailVal, passVal) => {
    setEmail(emailVal);
    setPassword(passVal);
  };

  const quickLogins = [
    {
      label: 'Customer',
      email: 'customer@example.com',
      pass: 'password123',
      className: 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/40'
    },
    {
      label: 'Owner',
      email: 'owner@example.com',
      pass: 'password123',
      className: 'bg-purple-50 dark:bg-purple-950/20 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-900/40'
    },
    {
      label: 'Admin',
      email: 'admin@example.com',
      pass: 'password123',
      className: 'bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-900/40'
    }
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-gray-50 dark:bg-gray-950 px-4 py-10 transition-colors duration-200">
      <div className="max-w-md w-full p-8 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/50 dark:border-gray-800/50 shadow-lg space-y-6">

        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white">Welcome back</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Sign in to your DriveEase India account</p>
        </div>

        {/* Quick Login Tiles */}
        <div className="grid grid-cols-3 gap-2 text-xs">
          {quickLogins.map(({ label, email: e, pass: p, className }) => (
            <button
              key={e}
              type="button"
              onClick={() => fillCredentials(e, p)}
              className={`py-2 px-2 rounded-xl border text-center font-semibold transition-all hover:opacity-80 ${className}`}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="text-center text-3xs text-gray-400">Click a tile above to auto-fill demo credentials</p>

        {/* Error */}
        {localError && (
          <div className="flex items-center space-x-2 p-3.5 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 rounded-xl border border-red-100 dark:border-red-900/30 text-sm">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{localError}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 dark:border-gray-800 bg-white dark:bg-gray-900 rounded-xl focus:ring-2 focus:ring-indigo-500 text-sm dark:text-white"
                placeholder="name@example.com"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="block w-full pl-10 pr-10 py-2.5 border border-gray-300 dark:border-gray-800 bg-white dark:bg-gray-900 rounded-xl focus:ring-2 focus:ring-indigo-500 text-sm dark:text-white"
                placeholder="••••••••"
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-indigo-600">
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl shadow-md transition-all disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 dark:text-gray-400">
          Don't have an account?{' '}
          <Link to="/register" className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">Create account</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;

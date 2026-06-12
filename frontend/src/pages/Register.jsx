import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Lock, Shield, UserCircle2, AlertCircle } from 'lucide-react';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('customer'); // Default role: customer
  const [localError, setLocalError] = useState('');
  
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');

    if (!name || !email || !password) {
      return setLocalError('Please fill in all fields.');
    }

    if (password.length < 6) {
      return setLocalError('Password must be at least 6 characters long.');
    }

    try {
      const registeredUser = await register(name, email, password, role);
      if (registeredUser.role === 'owner') {
        navigate('/owner-dashboard');
      } else {
        navigate('/vehicles');
      }
    } catch (err) {
      setLocalError(err.message || 'Registration failed. Try again.');
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-gray-50 dark:bg-gray-950 px-4 sm:px-6 lg:px-8 py-10 transition-colors duration-200">
      <div className="max-w-md w-full space-y-8 p-8 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/50 dark:border-gray-800/50 shadow-lg">
        
        {/* Title */}
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white">
            Create an account
          </h2>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Join DriveEase and get started today
          </p>
        </div>

        {/* Error notification */}
        {localError && (
          <div className="flex items-center space-x-2 p-4 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 rounded-xl border border-red-100 dark:border-red-900/30 text-sm">
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
            <span>{localError}</span>
          </div>
        )}

        {/* Form */}
        <form className="mt-6 space-y-6" onSubmit={handleSubmit}>
          
          {/* Interactive Role Selector */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 text-center">
              Choose Account Type
            </label>
            <div className="grid grid-cols-2 gap-4">
              
              {/* Customer Selector Card */}
              <button
                type="button"
                onClick={() => setRole('customer')}
                className={`flex flex-col items-center p-4 rounded-xl border text-center transition-all ${
                  role === 'customer'
                    ? 'border-indigo-600 bg-indigo-50/45 dark:bg-indigo-950/25 text-indigo-700 dark:text-indigo-400 ring-2 ring-indigo-500'
                    : 'border-gray-200 dark:border-gray-800 hover:border-indigo-400 text-gray-500 dark:text-gray-400'
                }`}
              >
                <UserCircle2 className="h-8 w-8 mb-2" />
                <span className="text-sm font-semibold">Customer</span>
                <span className="text-xxs mt-1 text-gray-400">Renting vehicles</span>
              </button>

              {/* Owner Selector Card */}
              <button
                type="button"
                onClick={() => setRole('owner')}
                className={`flex flex-col items-center p-4 rounded-xl border text-center transition-all ${
                  role === 'owner'
                    ? 'border-indigo-600 bg-indigo-50/45 dark:bg-indigo-950/25 text-indigo-700 dark:text-indigo-400 ring-2 ring-indigo-500'
                    : 'border-gray-200 dark:border-gray-800 hover:border-indigo-400 text-gray-500 dark:text-gray-400'
                }`}
              >
                <Shield className="h-8 w-8 mb-2" />
                <span className="text-sm font-semibold">Owner</span>
                <span className="text-xxs mt-1 text-gray-400">Listing vehicles</span>
              </button>

            </div>
          </div>

          <div className="space-y-4">
            
            {/* Name input */}
            <div>
              <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <User className="h-5 w-5" />
                </div>
                <input
                  id="fullName"
                  name="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 dark:border-gray-800 bg-white dark:bg-gray-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:text-white transition-all text-sm"
                  placeholder="John Doe"
                />
              </div>
            </div>

            {/* Email input */}
            <div>
              <label htmlFor="email-address" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <Mail className="h-5 w-5" />
                </div>
                <input
                  id="email-address"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 dark:border-gray-800 bg-white dark:bg-gray-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:text-white transition-all text-sm"
                  placeholder="name@example.com"
                />
              </div>
            </div>

            {/* Password input */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <Lock className="h-5 w-5" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 dark:border-gray-800 bg-white dark:bg-gray-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:text-white transition-all text-sm"
                  placeholder="••••••••"
                />
              </div>
            </div>

          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-3 px-4 border border-transparent text-sm font-semibold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50"
            >
              {loading ? 'Creating account...' : 'Register Account'}
            </button>
          </div>
        </form>

        <div className="text-center mt-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
              Sign in
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
};

export default Register;

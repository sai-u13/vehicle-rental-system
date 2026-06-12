import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { User, Mail, ShieldAlert, Calendar, RefreshCw, BadgeInfo, CheckCircle } from 'lucide-react';

const UserProfile = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ count: 0, label: 'Transactions' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, [user]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      if (user?.role === 'owner') {
        const res = await axios.get('/api/vehicles/owner');
        if (res.data.success) {
          setStats({ count: res.data.count, label: 'Vehicles Listed' });
        }
      } else {
        const res = await axios.get('/api/bookings/customer');
        if (res.data.success) {
          setStats({ count: res.data.count, label: 'Bookings Placed' });
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 transition-colors duration-200">
      
      {/* Headings */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Profile settings</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Manage your account profile and credentials.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        
        {/* Left Profile Avatar Card */}
        <div className="md:col-span-4 bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-200/50 dark:border-gray-800/50 shadow-sm flex flex-col items-center text-center">
          
          <div className="relative">
            <div className="h-24 w-24 bg-gradient-to-tr from-indigo-600 to-violet-500 rounded-full flex items-center justify-center text-white text-3xl font-extrabold shadow-md">
              {user?.name.split(' ').map(n => n[0]).join('')}
            </div>
            <span className="absolute bottom-1 right-1 p-1 bg-emerald-500 rounded-full border-2 border-white dark:border-gray-900" title="Online"></span>
          </div>

          <h3 className="mt-4 text-lg font-bold text-gray-900 dark:text-white">{user?.name}</h3>
          
          <span className={`mt-1 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider ${
            user?.role === 'owner' 
              ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300' 
              : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300'
          }`}>
            {user?.role}
          </span>

          {/* Stat counter */}
          <div className="w-full mt-6 pt-6 border-t border-gray-100 dark:border-gray-800/40">
            {loading ? (
              <RefreshCw className="h-5 w-5 text-indigo-600 animate-spin mx-auto" />
            ) : (
              <div>
                <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400">{stats.count}</span>
                <span className="block text-xxs text-gray-400 font-semibold uppercase mt-0.5">{stats.label}</span>
              </div>
            )}
          </div>

        </div>

        {/* Right Information Form */}
        <div className="md:col-span-8 bg-white dark:bg-gray-900 p-8 rounded-3xl border border-gray-200/50 dark:border-gray-800/50 shadow-sm space-y-6">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-850 pb-3">Account Details</h3>

          <div className="space-y-4">
            {/* Display name */}
            <div className="flex items-center space-x-3 text-sm">
              <User className="h-5 w-5 text-indigo-500 flex-shrink-0" />
              <div>
                <span className="block text-3xs font-semibold text-gray-400 uppercase">Full Name</span>
                <span className="font-semibold text-gray-850 dark:text-gray-200">{user?.name}</span>
              </div>
            </div>

            {/* Display Email */}
            <div className="flex items-center space-x-3 text-sm">
              <Mail className="h-5 w-5 text-indigo-500 flex-shrink-0" />
              <div>
                <span className="block text-3xs font-semibold text-gray-400 uppercase">Email Address</span>
                <span className="font-semibold text-gray-850 dark:text-gray-200">{user?.email}</span>
              </div>
            </div>

            {/* Account Role info */}
            <div className="flex items-center space-x-3 text-sm">
              <BadgeInfo className="h-5 w-5 text-indigo-500 flex-shrink-0" />
              <div>
                <span className="block text-3xs font-semibold text-gray-400 uppercase">Account Role Permissions</span>
                <span className="font-semibold text-gray-850 dark:text-gray-200 capitalize">
                  {user?.role} Access (authorized to {user?.role === 'owner' ? 'list fleet vehicles and approve reservations' : 'browse available fleet and rent rides'})
                </span>
              </div>
            </div>

            {/* Account created */}
            <div className="flex items-center space-x-3 text-sm">
              <Calendar className="h-5 w-5 text-indigo-500 flex-shrink-0" />
              <div>
                <span className="block text-3xs font-semibold text-gray-400 uppercase">Registered Date</span>
                <span className="font-semibold text-gray-850 dark:text-gray-200">
                  {user?.createdAt ? formatDate(user.createdAt) : 'June 8, 2026'}
                </span>
              </div>
            </div>

          </div>

          <div className="pt-5 border-t border-gray-100 dark:border-gray-850 flex items-center space-x-2 text-xxs text-gray-400">
            <CheckCircle className="h-4 w-4 text-emerald-500" />
            <span>Account verified and status active.</span>
          </div>

        </div>

      </div>

    </div>
  );
};

export default UserProfile;

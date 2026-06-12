import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Trash2, RefreshCw, AlertCircle, Users, Car, User } from 'lucide-react';

const AdminUsers = () => {
  const [activeTab, setActiveTab] = useState('customers');
  const [customers, setCustomers] = useState([]);
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionId, setActionId] = useState(null);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      const [custRes, ownRes] = await Promise.all([
        axios.get('/api/admin/users'),
        axios.get('/api/admin/owners')
      ]);
      if (custRes.data.success) setCustomers(custRes.data.data);
      if (ownRes.data.success) setOwners(ownRes.data.data);
    } catch (err) {
      setError('Failed to load users.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (userId) => {
    if (!window.confirm('Remove this user from the platform?')) return;
    try {
      setActionId(userId);
      await axios.delete(`/api/admin/users/${userId}`);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not remove user.');
    } finally {
      setActionId(null);
    }
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  const UserTable = ({ users, roleType }) => (
    users.length === 0 ? (
      <div className="text-center py-20 text-sm text-gray-400">No {roleType}s registered yet.</div>
    ) : (
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50 dark:bg-gray-950 text-gray-400 text-xxs font-bold uppercase tracking-wider">
            <tr>
              <th className="py-4 px-5">#</th>
              <th className="py-4 px-5">Name</th>
              <th className="py-4 px-5">Email</th>
              <th className="py-4 px-5">Role</th>
              {roleType === 'owner' && <th className="py-4 px-5">Vehicles</th>}
              <th className="py-4 px-5">Joined</th>
              <th className="py-4 px-5 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-850 text-sm">
            {users.map((user, idx) => (
              <tr key={user._id} className="hover:bg-gray-50/50 dark:hover:bg-gray-950/20">
                <td className="py-4 px-5 text-xs text-gray-400">{idx + 1}</td>
                <td className="py-4 px-5">
                  <div className="flex items-center space-x-3">
                    <div className="h-8 w-8 rounded-full bg-indigo-100 dark:bg-indigo-950/40 flex items-center justify-center text-indigo-700 dark:text-indigo-400 font-bold text-xs">
                      {user.name?.[0]?.toUpperCase()}
                    </div>
                    <span className="font-semibold text-gray-900 dark:text-white text-sm">{user.name}</span>
                  </div>
                </td>
                <td className="py-4 px-5 text-xs text-gray-600 dark:text-gray-400">{user.email}</td>
                <td className="py-4 px-5">
                  <span className={`px-2 py-0.5 rounded-full text-xxs font-bold ${
                    user.role === 'owner' ? 'bg-purple-100 text-purple-700 dark:bg-purple-950/30 dark:text-purple-400' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400'
                  }`}>{user.role}</span>
                </td>
                {roleType === 'owner' && (
                  <td className="py-4 px-5">
                    <span className="flex items-center space-x-1 text-xs text-gray-700 dark:text-gray-300">
                      <Car className="h-3.5 w-3.5 text-indigo-500" />
                      <span>{user.vehicleCount || 0} listed</span>
                    </span>
                  </td>
                )}
                <td className="py-4 px-5 text-xs text-gray-500 dark:text-gray-400">{formatDate(user.createdAt)}</td>
                <td className="py-4 px-5">
                  <div className="flex justify-center">
                    <button onClick={() => handleDelete(user._id)} disabled={actionId === user._id}
                      className="flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 text-xxs font-bold transition-all disabled:opacity-50">
                      <Trash2 className="h-3.5 w-3.5" /><span>Remove</span>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Manage Users</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">View all registered customers and vehicle owners. Remove suspicious accounts.</p>
      </div>

      {error && (
        <div className="flex items-center space-x-2 p-4 bg-red-50 dark:bg-red-950/20 text-red-700 rounded-xl border border-red-100 mb-6 text-sm">
          <AlertCircle className="h-4 w-4 flex-shrink-0" /><span>{error}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex space-x-2 mb-6">
        <button onClick={() => setActiveTab('customers')}
          className={`flex items-center space-x-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all border ${activeTab === 'customers' ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' : 'bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-800 hover:border-indigo-400'}`}>
          <User className="h-4 w-4" />
          <span>Customers ({customers.length})</span>
        </button>
        <button onClick={() => setActiveTab('owners')}
          className={`flex items-center space-x-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all border ${activeTab === 'owners' ? 'bg-purple-600 text-white border-purple-600 shadow-sm' : 'bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-800 hover:border-purple-400'}`}>
          <Users className="h-4 w-4" />
          <span>Vehicle Owners ({owners.length})</span>
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><RefreshCw className="h-8 w-8 text-indigo-600 animate-spin" /></div>
      ) : (
        <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-200/50 dark:border-gray-800/50 shadow-sm overflow-hidden">
          {activeTab === 'customers' ? <UserTable users={customers} roleType="customer" /> : <UserTable users={owners} roleType="owner" />}
        </div>
      )}
    </div>
  );
};

export default AdminUsers;

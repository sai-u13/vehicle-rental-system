import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Users, Car, IndianRupee, CalendarCheck, AlertTriangle, Clock, RefreshCw, CheckCircle, XCircle } from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [pendingVehicles, setPendingVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, vehiclesRes] = await Promise.all([
        axios.get('/api/admin/stats'),
        axios.get('/api/admin/vehicles?approvalStatus=Pending')
      ]);
      if (statsRes.data.success) setStats(statsRes.data.data);
      if (vehiclesRes.data.success) setPendingVehicles(vehiclesRes.data.data);
    } catch (err) {
      console.error('Admin dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApproval = async (vehicleId, action) => {
    try {
      setActionId(vehicleId);
      await axios.put(`/api/admin/vehicles/${vehicleId}/${action}`);
      fetchData();
    } catch (err) {
      alert('Action failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setActionId(null);
    }
  };

  if (loading) return <div className="flex justify-center py-40"><RefreshCw className="h-8 w-8 text-indigo-600 animate-spin" /></div>;

  const statCards = [
    { icon: Users, label: 'Customers', value: stats?.totalCustomers || 0, color: 'indigo', link: '/admin/users' },
    { icon: Car, label: 'Vehicle Owners', value: stats?.totalOwners || 0, color: 'purple', link: '/admin/users' },
    { icon: Car, label: 'Total Vehicles', value: stats?.totalVehicles || 0, color: 'emerald', link: '/admin/vehicles' },
    { icon: IndianRupee, label: 'Platform Revenue', value: `₹${(stats?.totalRevenue || 0).toLocaleString('en-IN')}`, color: 'amber', link: '/admin/bookings' },
    { icon: CalendarCheck, label: 'Active Bookings', value: stats?.activeBookings || 0, color: 'blue', link: '/admin/bookings' },
    { icon: AlertTriangle, label: 'Pending Approvals', value: stats?.pendingVehicles || 0, color: 'rose', link: '/admin/vehicles' },
  ];

  const colorMap = {
    indigo: 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400',
    purple: 'bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400',
    emerald: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400',
    amber: 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400',
    blue: 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400',
    rose: 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Admin Control Panel</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Manage the DriveEase India platform — users, vehicles, bookings, and revenue.</p>
        </div>
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400 border border-rose-200/50 uppercase tracking-wider">⚙️ Admin</span>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-5 mb-10">
        {statCards.map(({ icon: Icon, label, value, color, link }) => (
          <Link key={label} to={link}
            className="bg-white dark:bg-gray-900 p-5 rounded-2xl border border-gray-200/50 dark:border-gray-800/50 shadow-sm hover:shadow-md hover:border-indigo-500/20 transition-all flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{label}</p>
              <p className="text-2xl font-black text-gray-900 dark:text-white mt-1">{value}</p>
            </div>
            <div className={`p-3 rounded-xl ${colorMap[color]}`}>
              <Icon className="h-6 w-6" />
            </div>
          </Link>
        ))}
      </div>

      {/* Pending Vehicle Approvals */}
      <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-200/50 dark:border-gray-800/50 shadow-sm p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center space-x-2">
            <Clock className="h-5 w-5 text-amber-500" />
            <span>Pending Vehicle Approvals ({pendingVehicles.length})</span>
          </h2>
          <Link to="/admin/vehicles" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">View all →</Link>
        </div>

        {pendingVehicles.length === 0 ? (
          <div className="text-center py-10 text-sm text-gray-400">✅ No pending vehicle approvals</div>
        ) : (
          <div className="space-y-4">
            {pendingVehicles.slice(0, 5).map((v) => (
              <div key={v._id} className="flex items-center justify-between p-4 rounded-2xl border border-amber-100 dark:border-amber-900/30 bg-amber-50/30 dark:bg-amber-950/10">
                <div className="flex items-center space-x-3">
                  <img src={v.image || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=200&q=70'} alt={v.name}
                    className="h-12 w-16 object-cover rounded-xl bg-gray-100" />
                  <div>
                    <p className="font-bold text-sm text-gray-900 dark:text-white">{v.name} <span className="text-3xs text-gray-400 uppercase">({v.type})</span></p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{v.city}, {v.state} · ₹{v.pricePerDay.toLocaleString('en-IN')}/day</p>
                    <p className="text-3xs text-gray-400">Owner: {v.owner?.name} ({v.owner?.email})</p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button onClick={() => handleApproval(v._id, 'approve')} disabled={actionId === v._id}
                    className="flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/30 dark:hover:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 text-xs font-bold transition-all disabled:opacity-50">
                    <CheckCircle className="h-4 w-4" /><span>Approve</span>
                  </button>
                  <button onClick={() => handleApproval(v._id, 'reject')} disabled={actionId === v._id}
                    className="flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 dark:bg-red-950/30 dark:hover:bg-red-950/60 text-red-700 dark:text-red-400 text-xs font-bold transition-all disabled:opacity-50">
                    <XCircle className="h-4 w-4" /><span>Reject</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;

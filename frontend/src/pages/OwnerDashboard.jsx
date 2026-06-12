import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { DollarSign, Car, CalendarClock, ShieldAlert, CheckCircle, XCircle, Navigation, RefreshCw } from 'lucide-react';

const OwnerDashboard = () => {
  const [metrics, setMetrics] = useState({
    totalEarnings: 0,
    activeRentals: 0,
    fleetSize: 0,
  });
  const [pendingBookings, setPendingBookings] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionId, setActionId] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Fetch owner vehicles
      const vRes = await axios.get('/api/vehicles/owner');
      // Fetch owner bookings
      const bRes = await axios.get('/api/bookings/owner');

      if (vRes.data.success && bRes.data.success) {
        const fleet = vRes.data.data;
        const bookings = bRes.data.data;

        // Calculate statistics
        const fleetSize = fleet.length;
        const activeRentals = bookings.filter(b => b.status === 'Confirmed').length;
        const totalEarnings = bookings
          .filter(b => b.status === 'Confirmed' || b.status === 'Completed')
          .reduce((sum, b) => sum + b.totalAmount, 0);

        setMetrics({ totalEarnings, activeRentals, fleetSize });
        setVehicles(fleet.slice(0, 3)); // show top 3 vehicles in preview
        setPendingBookings(bookings.filter(b => b.status === 'Pending'));
      }
    } catch (err) {
      setError('Failed to fetch dashboard metrics.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (bookingId, newStatus) => {
    try {
      setActionId(bookingId);
      const res = await axios.put(`/api/bookings/${bookingId}/status`, { status: newStatus });
      if (res.data.success) {
        // Refresh metrics
        fetchDashboardData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update reservation status.');
      console.error(err);
    } finally {
      setActionId(null);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  if (loading) {
    return (
      <div className="flex justify-center py-40">
        <RefreshCw className="h-8 w-8 text-indigo-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 transition-colors duration-200">
      
      {/* Headings */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Owner Cockpit</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Overview of your rental operations, incoming request management, and earnings.
          </p>
        </div>
        <div className="flex space-x-3">
          <Link
            to="/owner-vehicles"
            className="px-4 py-2 border border-gray-300 dark:border-gray-800 text-sm font-semibold rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-900 transition-all text-center"
          >
            Manage Fleet
          </Link>
          <Link
            to="/owner-vehicles?add=true"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-sm font-semibold text-white rounded-xl shadow-sm transition-all text-center"
          >
            Add Vehicle
          </Link>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        
        {/* Metric 1 */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200/50 dark:border-gray-800/50 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Earnings</span>
            <span className="block text-2xl font-black text-indigo-600 dark:text-indigo-400 mt-1">₹{Number(metrics.totalEarnings || 0).toLocaleString('en-IN')}</span>
          </div>
          <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 rounded-xl text-indigo-600">
            <DollarSign className="h-6 w-6" />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200/50 dark:border-gray-800/50 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Active Rentals</span>
            <span className="block text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">{metrics.activeRentals}</span>
          </div>
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl text-emerald-600">
            <CalendarClock className="h-6 w-6" />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200/50 dark:border-gray-800/50 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Fleet size</span>
            <span className="block text-2xl font-black text-purple-600 dark:text-purple-400 mt-1">{metrics.fleetSize} vehicles</span>
          </div>
          <div className="p-3 bg-purple-50 dark:bg-purple-950/40 rounded-xl text-purple-600">
            <Car className="h-6 w-6" />
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Pending Reservation requests */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-200/50 dark:border-gray-800/50 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center space-x-2">
              <ShieldAlert className="h-5 w-5 text-indigo-500" />
              <span>Pending Bookings</span>
            </h2>
            <p className="text-xs text-gray-500 mt-1">Approve or reject incoming reservation requests.</p>
            
            {pendingBookings.length === 0 ? (
              <div className="text-center py-12 text-xs text-gray-400 mt-4">
                No pending requests at the moment.
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {pendingBookings.map((b) => (
                  <div key={b._id} className="p-4 rounded-2xl border border-gray-100 dark:border-gray-800/60 flex items-center justify-between flex-wrap gap-4">
                    <div>
                      <h4 className="text-sm font-bold text-gray-900 dark:text-white">{b.vehicle?.name}</h4>
                      <p className="text-xxs text-gray-400 mt-1">
                        Client: {b.customer?.name} • Dates: {formatDate(b.startDate)} - {formatDate(b.endDate)}
                      </p>
                      <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mt-1">₹{Number(b.totalAmount || 0).toLocaleString('en-IN')}</p>
                    </div>
                    
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleUpdateStatus(b._id, 'Confirmed')}
                        disabled={actionId === b._id}
                        className="p-2 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/30 dark:hover:bg-emerald-950/60 rounded-xl text-emerald-600 dark:text-emerald-400 transition-colors"
                        title="Approve booking"
                      >
                        <CheckCircle className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(b._id, 'Cancelled')}
                        disabled={actionId === b._id}
                        className="p-2 bg-red-50 hover:bg-red-100 dark:bg-red-950/30 dark:hover:bg-red-950/60 rounded-xl text-red-600 dark:text-red-400 transition-colors"
                        title="Decline booking"
                      >
                        <XCircle className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Fleet Summary */}
        <div className="lg:col-span-5">
          <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-200/50 dark:border-gray-800/50 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center space-x-2">
              <Car className="h-5 w-5 text-indigo-500" />
              <span>Fleet Summary</span>
            </h2>
            <p className="text-xs text-gray-500 mt-1">Quick view of your listed fleet.</p>

            {vehicles.length === 0 ? (
              <div className="text-center py-12 text-xs text-gray-400 mt-4">
                No vehicles listed yet.
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {vehicles.map((v) => (
                  <div key={v._id} className="flex items-center space-x-3 p-3 rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <img
                      src={v.image || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=500&q=80'}
                      alt={v.name}
                      className="h-12 w-16 object-cover rounded-lg bg-gray-100"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-bold text-gray-900 dark:text-white truncate">{v.name}</h4>
                      <p className="text-3xs text-gray-400 mt-0.5">{v.location} • {v.vehicleNumber}</p>
                    </div>
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider border border-gray-200 dark:border-gray-800 rounded px-1.5 py-0.5 bg-gray-50 dark:bg-gray-950">
                      {v.availabilityStatus}
                    </span>
                  </div>
                ))}
                
                <Link
                  to="/owner-vehicles"
                  className="block text-center text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline pt-2"
                >
                  Manage all vehicles
                </Link>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};

export default OwnerDashboard;

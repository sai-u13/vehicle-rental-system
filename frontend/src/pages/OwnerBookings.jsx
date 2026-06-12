import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Calendar, User, Navigation, CheckCircle, XCircle, RefreshCw, AlertCircle, Play } from 'lucide-react';

const OwnerBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState(null);

  useEffect(() => {
    fetchOwnerBookings();
  }, []);

  const fetchOwnerBookings = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await axios.get('/api/bookings/owner');
      if (res.data.success) {
        setBookings(res.data.data);
      }
    } catch (err) {
      setError('Failed to fetch bookings on your vehicles.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (bookingId, newStatus) => {
    let confirmMsg = `Are you sure you want to change status to ${newStatus}?`;
    if (newStatus === 'Cancelled') confirmMsg = 'Are you sure you want to decline/cancel this booking request?';
    if (newStatus === 'Completed') confirmMsg = 'Are you sure the rental has completed and the vehicle has been returned safely?';
    
    if (!window.confirm(confirmMsg)) return;

    try {
      setActionLoadingId(bookingId);
      const res = await axios.put(`/api/bookings/${bookingId}/status`, { status: newStatus });
      if (res.data.success) {
        fetchOwnerBookings();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update reservation status.');
      console.error(err);
    } finally {
      setActionLoadingId(null);
    }
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const getStatusBadge = (status) => {
    const styles = {
      Pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200/50',
      Confirmed: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300 border-indigo-200/50',
      Completed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300 border-emerald-200/50',
      Cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border-red-200/50'
    };

    return (
      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${styles[status] || ''}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 transition-colors duration-200">
      
      {/* Headings */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Reservations Log</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Manage bookings for your listed vehicles. Track active runs and review rental statistics.
        </p>
      </div>

      {/* Error display */}
      {error && (
        <div className="flex items-center space-x-2 p-4 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 rounded-xl border border-red-100 dark:border-red-900/30 text-sm mb-8">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Loading list */}
      {loading ? (
        <div className="flex justify-center py-20">
          <RefreshCw className="h-8 w-8 text-indigo-600 animate-spin" />
        </div>
      ) : bookings.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-gray-200 dark:border-gray-800 rounded-3xl bg-white dark:bg-gray-900 p-8">
          <p className="text-gray-500 dark:text-gray-400">No booking requests have been received yet.</p>
        </div>
      ) : (
        /* Booking Table list */
        <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-200/50 dark:border-gray-800/50 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-850 bg-gray-50 dark:bg-gray-950 text-gray-400 text-xxs font-bold uppercase tracking-wider">
                  <th className="py-4 px-6">Vehicle</th>
                  <th className="py-4 px-6">Customer</th>
                  <th className="py-4 px-6">Rental Dates</th>
                  <th className="py-4 px-6">Total Cost</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-850 text-sm text-gray-700 dark:text-gray-300">
                {bookings.map((booking) => (
                  <tr key={booking._id} className="hover:bg-gray-50/50 dark:hover:bg-gray-950/20 transition-colors">
                    
                    {/* Vehicle details */}
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-3">
                        <img
                          src={booking.vehicle?.image || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=500&q=80'}
                          alt={booking.vehicle?.name}
                          className="h-9 w-12 object-cover rounded-lg bg-gray-100"
                        />
                        <div>
                          <span className="font-bold text-gray-950 dark:text-white block truncate max-w-[150px]">
                            {booking.vehicle?.name || 'Deleted Vehicle'}
                          </span>
                          <span className="text-3xs text-gray-400 block">{booking.vehicle?.vehicleNumber}</span>
                        </div>
                      </div>
                    </td>

                    {/* Customer details */}
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-1">
                        <User className="h-4 w-4 text-indigo-500" />
                        <div>
                          <span className="font-medium text-gray-900 dark:text-white block">{booking.customer?.name}</span>
                          <span className="text-xxs text-gray-400 block">{booking.customer?.email}</span>
                        </div>
                      </div>
                    </td>

                    {/* Dates */}
                    <td className="py-4 px-6 text-xs font-medium">
                      <div className="flex flex-col space-y-0.5">
                        <span>{formatDate(booking.startDate)}</span>
                        <span className="text-gray-400">to</span>
                        <span>{formatDate(booking.endDate)}</span>
                      </div>
                    </td>

                    {/* Cost */}
                    <td className="py-4 px-6 font-extrabold text-indigo-600 dark:text-indigo-400">
                      ₹{Number(booking.totalAmount || 0).toLocaleString('en-IN')}
                    </td>

                    {/* Status Badge */}
                    <td className="py-4 px-6">{getStatusBadge(booking.status)}</td>

                    {/* Action buttons */}
                    <td className="py-4 px-6 text-center">
                      <div className="flex items-center justify-center space-x-2">
                        
                        {/* Pending Controls */}
                        {booking.status === 'Pending' && (
                          <>
                            <button
                              onClick={() => handleUpdateStatus(booking._id, 'Confirmed')}
                              disabled={actionLoadingId === booking._id}
                              className="inline-flex items-center justify-center space-x-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/30 dark:hover:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-xl text-xs font-bold transition-all"
                            >
                              <CheckCircle className="h-4 w-4" />
                              <span>Approve</span>
                            </button>
                            <button
                              onClick={() => handleUpdateStatus(booking._id, 'Cancelled')}
                              disabled={actionLoadingId === booking._id}
                              className="inline-flex items-center justify-center space-x-1.5 px-3 py-1.5 bg-red-50 hover:bg-red-100 dark:bg-red-950/30 dark:hover:bg-red-950/60 text-red-600 dark:text-red-400 rounded-xl text-xs font-bold transition-all"
                            >
                              <XCircle className="h-4 w-4" />
                              <span>Reject</span>
                            </button>
                          </>
                        )}

                        {/* Confirmed Controls */}
                        {booking.status === 'Confirmed' && (
                          <>
                            <button
                              onClick={() => handleUpdateStatus(booking._id, 'Completed')}
                              disabled={actionLoadingId === booking._id}
                              className="inline-flex items-center justify-center space-x-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/30 dark:hover:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-xl text-xs font-bold transition-all"
                            >
                              <CheckCircle className="h-4 w-4" />
                              <span>Complete Trip</span>
                            </button>
                            <Link
                              to={`/tracking/${booking._id}`}
                              className="inline-flex items-center justify-center space-x-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
                            >
                              <Navigation className="h-3.5 w-3.5" />
                              <span>GPS Track</span>
                            </Link>
                          </>
                        )}

                        {/* Complete/Cancelled placeholder */}
                        {(booking.status === 'Completed' || booking.status === 'Cancelled') && (
                          <span className="text-xxs text-gray-400 italic">No actions available</span>
                        )}

                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};

export default OwnerBookings;

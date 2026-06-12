import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { AlertCircle, CalendarCheck, CheckCircle, IndianRupee, RefreshCw, XCircle } from 'lucide-react';

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionId, setActionId] = useState(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await axios.get('/api/admin/bookings');
      if (res.data.success) setBookings(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) =>
    new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  const handleStatusUpdate = async (bookingId, status) => {
    try {
      setActionId(bookingId);
      setError('');
      const res = await axios.put(`/api/bookings/${bookingId}/status`, { status });
      if (res.data.success) fetchBookings();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update booking request.');
    } finally {
      setActionId(null);
    }
  };

  const statusBadge = (status) => {
    const styles = {
      Pending: 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400',
      Confirmed: 'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400',
      Completed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400',
      Cancelled: 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400'
    };

    return (
      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${styles[status] || styles.Pending}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Manage Bookings</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Review all customer bookings and platform revenue in Indian Rupees.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchBookings}
          className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-semibold bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:border-indigo-400"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="flex items-center space-x-2 p-4 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 rounded-xl border border-red-100 mb-6 text-sm">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <RefreshCw className="h-8 w-8 text-indigo-600 animate-spin" />
        </div>
      ) : bookings.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-gray-200 dark:border-gray-800 rounded-3xl p-8">
          <CalendarCheck className="h-10 w-10 mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500 dark:text-gray-400">No bookings found.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-200/50 dark:border-gray-800/50 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 dark:bg-gray-950 text-gray-400 text-xxs font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-4 px-5">Vehicle</th>
                  <th className="py-4 px-5">Customer</th>
                  <th className="py-4 px-5">Owner</th>
                  <th className="py-4 px-5">Dates</th>
                  <th className="py-4 px-5">Amount</th>
                  <th className="py-4 px-5">Status</th>
                  <th className="py-4 px-5 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-850 text-sm">
                {bookings.map((booking) => (
                  <tr key={booking._id} className="hover:bg-gray-50/50 dark:hover:bg-gray-950/20">
                    <td className="py-4 px-5">
                      <p className="font-bold text-gray-900 dark:text-white text-sm">
                        {booking.vehicle?.name || 'Vehicle removed'}
                      </p>
                      <p className="text-3xs text-gray-400">
                        {booking.vehicle?.vehicleNumber || 'N/A'} · {booking.vehicle?.city || 'N/A'}, {booking.vehicle?.state || 'N/A'}
                      </p>
                    </td>
                    <td className="py-4 px-5">
                      <p className="text-xs font-medium text-gray-700 dark:text-gray-300">{booking.customer?.name || 'N/A'}</p>
                      <p className="text-3xs text-gray-400">{booking.customer?.email || 'N/A'}</p>
                    </td>
                    <td className="py-4 px-5">
                      <p className="text-xs font-medium text-gray-700 dark:text-gray-300">{booking.owner?.name || 'N/A'}</p>
                      <p className="text-3xs text-gray-400">{booking.owner?.email || 'N/A'}</p>
                    </td>
                    <td className="py-4 px-5 text-xs text-gray-600 dark:text-gray-400">
                      {formatDate(booking.startDate)} to {formatDate(booking.endDate)}
                    </td>
                    <td className="py-4 px-5">
                      <span className="inline-flex items-center text-sm font-extrabold text-indigo-600 dark:text-indigo-400">
                        <IndianRupee className="h-3.5 w-3.5" />
                        {Number(booking.totalAmount || 0).toLocaleString('en-IN')}
                      </span>
                    </td>
                    <td className="py-4 px-5">{statusBadge(booking.status)}</td>
                    <td className="py-4 px-5">
                      <div className="flex items-center justify-center space-x-2">
                        {booking.status === 'Pending' && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleStatusUpdate(booking._id, 'Confirmed')}
                              disabled={actionId === booking._id}
                              className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 text-xs font-bold disabled:opacity-50"
                            >
                              <CheckCircle className="h-4 w-4" />
                              <span>Approve</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleStatusUpdate(booking._id, 'Cancelled')}
                              disabled={actionId === booking._id}
                              className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400 text-xs font-bold disabled:opacity-50"
                            >
                              <XCircle className="h-4 w-4" />
                              <span>Reject</span>
                            </button>
                          </>
                        )}
                        {booking.status === 'Confirmed' && (
                          <button
                            type="button"
                            onClick={() => handleStatusUpdate(booking._id, 'Completed')}
                            disabled={actionId === booking._id}
                            className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-400 text-xs font-bold disabled:opacity-50"
                          >
                            <CheckCircle className="h-4 w-4" />
                            <span>Complete</span>
                          </button>
                        )}
                        {(booking.status === 'Completed' || booking.status === 'Cancelled') && (
                          <span className="text-xxs text-gray-400">No action</span>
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

export default AdminBookings;

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Calendar, MapPin, Tag, Navigation, AlertCircle, RefreshCw, XCircle } from 'lucide-react';

const CustomerBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await axios.get('/api/bookings/customer');
      if (res.data.success) {
        setBookings(res.data.data);
      }
    } catch (err) {
      setError('Could not retrieve your booking history.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking request?')) return;

    try {
      setActionLoadingId(bookingId);
      const res = await axios.put(`/api/bookings/${bookingId}/status`, { status: 'Cancelled' });
      if (res.data.success) {
        // Refresh listings
        fetchBookings();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Cancellation failed.');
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
      
      {/* Title */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Your Rental Bookings</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Monitor your active reservations, cancel requests, and track your vehicle live on GPS maps.
        </p>
      </div>

      {/* Error notify */}
      {error && (
        <div className="flex items-center space-x-2 p-4 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 rounded-xl border border-red-100 dark:border-red-900/30 text-sm mb-8">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="flex justify-center py-20">
          <RefreshCw className="h-8 w-8 text-indigo-600 animate-spin" />
        </div>
      ) : bookings.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-gray-200 dark:border-gray-800 rounded-3xl bg-white dark:bg-gray-900 p-8">
          <p className="text-gray-500 dark:text-gray-400 mb-6">You have no booking records yet.</p>
          <Link
            to="/vehicles"
            className="inline-flex items-center px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow transition-all"
          >
            Find a Ride
          </Link>
        </div>
      ) : (
        /* Bookings List */
        <div className="space-y-6">
          {bookings.map((booking) => (
            <div
              key={booking._id}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/50 dark:border-gray-800/50 overflow-hidden shadow-sm flex flex-col md:flex-row hover:border-indigo-500/20 transition-all duration-200"
            >
              {/* Vehicle Preview image */}
              <div className="w-full md:w-64 h-48 md:h-auto bg-gray-100 dark:bg-gray-800 relative">
                <img
                  src={booking.vehicle?.image || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=500&q=80'}
                  alt={booking.vehicle?.name || 'Vehicle'}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Booking specifications */}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-3xs uppercase font-bold text-gray-400 tracking-wider">
                        {booking.vehicle?.type}
                      </span>
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white mt-0.5">
                        {booking.vehicle?.name || 'Vehicle Deleted'}
                      </h2>
                    </div>
                    <div>{getStatusBadge(booking.status)}</div>
                  </div>

                  {/* Metadata: Dates, Location, registration */}
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-gray-600 dark:text-gray-400">
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-indigo-500" />
                      <div>
                        <span className="block text-4xs font-semibold text-gray-400 uppercase">Dates</span>
                        <span className="font-semibold text-gray-800 dark:text-gray-200">
                          {formatDate(booking.startDate)} - {formatDate(booking.endDate)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <MapPin className="h-4 w-4 text-indigo-500" />
                      <div>
                        <span className="block text-4xs font-semibold text-gray-400 uppercase">Station</span>
                        <span className="font-semibold text-gray-800 dark:text-gray-200">
                          {booking.vehicle?.location || 'Unknown'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Tag className="h-4 w-4 text-indigo-500" />
                      <div>
                        <span className="block text-4xs font-semibold text-gray-400 uppercase">License</span>
                        <span className="font-semibold text-gray-850 dark:text-gray-300">
                          {booking.vehicle?.vehicleNumber || 'N/A'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom line: amount & CTA */}
                <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-800/40 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-baseline space-x-2">
                    <span className="text-xs text-gray-400">Total Charged:</span>
                    <span className="text-lg font-extrabold text-indigo-600 dark:text-indigo-400">₹{Number(booking.totalAmount || 0).toLocaleString('en-IN')}</span>
                  </div>

                  {/* Action triggers */}
                  <div className="flex space-x-3">
                    {/* Cancellation Trigger */}
                    {booking.status === 'Pending' && (
                      <button
                        onClick={() => handleCancelBooking(booking._id)}
                        disabled={actionLoadingId === booking._id}
                        className="flex items-center space-x-1.5 px-4 py-2 border border-red-200 dark:border-red-950 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/20 rounded-xl text-xs font-bold transition-all disabled:opacity-50"
                      >
                        <XCircle className="h-4 w-4" />
                        <span>Cancel Booking</span>
                      </button>
                    )}

                    {/* Live GPS Tracking Trigger */}
                    {booking.status === 'Confirmed' && (
                      <Link
                        to={`/tracking/${booking._id}`}
                        className="flex items-center space-x-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
                      >
                        <Navigation className="h-4 w-4" />
                        <span>Track Vehicle GPS</span>
                      </Link>
                    )}
                  </div>
                </div>

              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default CustomerBookings;

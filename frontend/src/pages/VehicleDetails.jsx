import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { MapPin, Calendar, CreditCard, User, Sparkles, AlertCircle, ArrowLeft, Shield } from 'lucide-react';

const VehicleDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Booking form state
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingError, setBookingError] = useState('');

  // AI Pricing analysis state
  const [aiPrices, setAiPrices] = useState({ Low: 0, Medium: 0, High: 0 });
  const [aiEngine, setAiEngine] = useState('');
  const [aiLoading, setAiLoading] = useState(true);

  useEffect(() => {
    fetchVehicleDetails();
  }, [id]);

  const fetchVehicleDetails = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await axios.get(`/api/vehicles/${id}`);
      if (res.data.success) {
        const vehicleData = res.data.data;
        setVehicle(vehicleData);
        // Load AI pricing breakdown
        fetchAIPricesBreakdown(vehicleData);
      }
    } catch (err) {
      setError('Could not retrieve vehicle details.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAIPricesBreakdown = async (vehicleData) => {
    try {
      setAiLoading(true);
      const levels = ['Low', 'Medium', 'High'];
      const priceResults = {};
      let engine = '';

      for (const lvl of levels) {
        const res = await axios.post('/api/vehicles/predict-price', {
          vehicleType: vehicleData.type,
          location: vehicleData.city || vehicleData.location,
          demandLevel: lvl
        });
        if (res.data.success) {
          priceResults[lvl] = res.data.data.predictedPrice;
          engine = res.data.data.source;
        }
      }
      setAiPrices(priceResults);
      setAiEngine(engine);
    } catch (err) {
      console.error('Error fetching AI prices:', err);
    } finally {
      setAiLoading(false);
    }
  };

  // Date difference helper
  const getDurationDays = () => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (start >= end) return 0;
    const diffTime = Math.abs(end - start);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
  };

  const durationDays = getDurationDays();
  const totalAmount = durationDays * (vehicle?.pricePerDay || 0);

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setBookingError('');
    setBookingSuccess(false);

    if (!isAuthenticated) {
      return navigate('/login');
    }

    if (user.role === 'admin') {
      return setBookingError('Admins manage requests from the admin panel. Please login as a customer or owner to book a vehicle.');
    }

    if (user.role === 'owner' && vehicle.owner?._id === user.id) {
      return setBookingError('You cannot book your own listed vehicle.');
    }

    if (!startDate || !endDate) {
      return setBookingError('Please select start and end dates.');
    }

    if (new Date(startDate) >= new Date(endDate)) {
      return setBookingError('End date must be after the start date.');
    }

    // Check if start date is in the past
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (new Date(startDate) < today) {
      return setBookingError('Booking start date cannot be in the past.');
    }

    try {
      setBookingLoading(true);
      const res = await axios.post('/api/bookings', {
        vehicleId: id,
        startDate,
        endDate
      });

      if (res.data.success) {
        setBookingSuccess(true);
        // Clear forms
        setStartDate('');
        setEndDate('');
        // Redirect to bookings list after a short delay
        setTimeout(() => {
          navigate('/bookings');
        }, 2500);
      }
    } catch (err) {
      setBookingError(err.response?.data?.message || 'Booking failed. Please check availability and try again.');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-40">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (error || !vehicle) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="text-red-500 mb-4 font-semibold text-lg flex justify-center items-center gap-2">
          <AlertCircle />
          <span>{error || 'Vehicle not found.'}</span>
        </div>
        <Link to="/vehicles" className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline">
          Return to listings
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 transition-colors duration-200">
      
      {/* Back button */}
      <Link to="/vehicles" className="inline-flex items-center space-x-2 text-sm text-gray-500 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400 mb-6 font-semibold">
        <ArrowLeft className="h-4 w-4" />
        <span>Back to listings</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Vehicle Profile & AI analysis */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Main Info Box */}
          <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-200/50 dark:border-gray-800/50 overflow-hidden shadow-sm">
            <div className="h-[400px] bg-gray-100 dark:bg-gray-800">
              <img
                src={vehicle.image || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800&q=80'}
                alt={vehicle.name}
                className="w-full h-full object-cover"
              />
            </div>
            
            <div className="p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40 uppercase tracking-wider">
                    {vehicle.type}
                  </span>
                  <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mt-2">{vehicle.name}</h1>
                </div>
                
                <div className="text-right">
                  <span className="text-xs text-gray-400 block font-medium">Daily Rate</span>
                  <span className="text-3xl font-black text-indigo-600 dark:text-indigo-400">₹{vehicle.pricePerDay.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Badges and metadata */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-100 dark:border-gray-800/40">
                <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                  <MapPin className="h-5 w-5 text-indigo-500" />
                  <div>
                    <span className="block text-3xs font-semibold text-gray-400 uppercase">City / State</span>
                    <span className="font-semibold text-gray-800 dark:text-gray-200">{vehicle.city || vehicle.location}, {vehicle.state}</span>
                    {vehicle.pickupLocation && <span className="block text-3xs text-gray-400 mt-0.5">Pickup: {vehicle.pickupLocation}</span>}
                    {vehicle.dropLocation && <span className="block text-3xs text-gray-400">Drop: {vehicle.dropLocation}</span>}
                  </div>
                </div>

                <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                  <Shield className="h-5 w-5 text-indigo-500" />
                  <div>
                    <span className="block text-3xs font-semibold text-gray-400 uppercase">Registration</span>
                    <span className="font-semibold text-gray-800 dark:text-gray-200">{vehicle.vehicleNumber}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400 col-span-2 sm:col-span-1">
                  <User className="h-5 w-5 text-indigo-500" />
                  <div>
                    <span className="block text-3xs font-semibold text-gray-400 uppercase">Owner</span>
                    <span className="font-semibold text-gray-800 dark:text-gray-200">{vehicle.owner?.name}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* AI Dynamic Price analysis */}
          <div className="bg-white dark:bg-gray-900 p-8 rounded-3xl border border-gray-200/50 dark:border-gray-800/50 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center space-x-2">
              <Sparkles className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              <span>AI Pricing Analysis</span>
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              AI-powered demand-based pricing (₹ INR) for {vehicle.city || vehicle.location}, {vehicle.state}.
            </p>

            {aiLoading ? (
              <div className="flex items-center justify-center py-6 mt-4">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600"></div>
              </div>
            ) : (
              <div className="mt-6">
                {/* Visual pricing meter bars */}
                <div className="space-y-4">
                  {Object.keys(aiPrices).map((lvl) => {
                    const price = aiPrices[lvl];
                    // Calculate percentage width for visual chart bars
                    const maxPrice = Math.max(...Object.values(aiPrices));
                    const widthPercent = maxPrice > 0 ? (price / maxPrice) * 100 : 0;
                    
                    const barColor = 
                      lvl === 'Low' ? 'bg-emerald-500' :
                      lvl === 'Medium' ? 'bg-indigo-500' : 'bg-rose-500';

                    return (
                      <div key={lvl} className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="text-gray-600 dark:text-gray-400">{lvl} Demand</span>
                          <span className="text-gray-950 dark:text-white">₹{price.toLocaleString('en-IN')}/day</span>
                        </div>
                        <div className="h-2 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                          <div className={`h-full ${barColor} rounded-full`} style={{ width: `${widthPercent}%` }}></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                <div className="mt-5 pt-4 border-t border-gray-100 dark:border-gray-800/40 text-4xs uppercase tracking-widest text-gray-400 text-center">
                  ML Prediction Engine: {aiEngine}
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Right Side: Booking Form */}
        <div className="lg:col-span-4">
          <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-200/50 dark:border-gray-800/50 shadow-sm sticky top-24">
            
            <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-indigo-500" />
              <span>Book Rental</span>
            </h3>

            {/* Error notifications */}
            {bookingError && (
              <div className="mt-4 flex items-center space-x-2 p-3.5 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 rounded-xl border border-red-100 dark:border-red-900/30 text-xs">
                <AlertCircle className="h-4.5 w-4.5 flex-shrink-0" />
                <span>{bookingError}</span>
              </div>
            )}

            {/* Success notifications */}
            {bookingSuccess && (
              <div className="mt-4 flex items-center space-x-2 p-3.5 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 rounded-xl border border-emerald-100 dark:border-emerald-900/30 text-xs">
                <AlertCircle className="h-4.5 w-4.5 flex-shrink-0" />
                <span>Booking created successfully! Redirecting...</span>
              </div>
            )}

            <form onSubmit={handleBookingSubmit} className="mt-6 space-y-4">
              
              {/* Start Date */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                  className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-800 bg-white dark:bg-gray-900 rounded-xl focus:ring-2 focus:ring-indigo-500 text-sm dark:text-white"
                />
              </div>

              {/* End Date */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  End Date
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  required
                  className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-800 bg-white dark:bg-gray-900 rounded-xl focus:ring-2 focus:ring-indigo-500 text-sm dark:text-white"
                />
              </div>

              {/* Pricing summary */}
              {durationDays > 0 && (
                <div className="pt-4 border-t border-dashed border-gray-200 dark:border-gray-800 space-y-2 mt-4 text-sm">
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Daily Rate</span>
                    <span>₹{vehicle.pricePerDay.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Duration</span>
                    <span>{durationDays} {durationDays === 1 ? 'day' : 'days'}</span>
                  </div>
                  <div className="flex justify-between items-baseline pt-2 border-t border-gray-100 dark:border-gray-800">
                    <span className="font-semibold text-gray-800 dark:text-gray-200">Total Amount</span>
                    <span className="text-xl font-extrabold text-indigo-600 dark:text-indigo-400">₹{totalAmount.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              )}

              {/* Booking Trigger Button */}
              {isAuthenticated ? (
                user?.role === 'admin' ? (
                  <div className="text-center p-3 text-xxs text-amber-600 bg-amber-50 dark:bg-amber-950/20 rounded-xl border border-amber-200">
                    Admins approve requests from the admin bookings panel.
                  </div>
                ) : (
                  <button
                    type="submit"
                    disabled={bookingLoading || bookingSuccess}
                    className="w-full flex items-center justify-center space-x-2 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl shadow-md text-sm font-semibold transition-all duration-200"
                  >
                    <CreditCard className="h-4.5 w-4.5" />
                    <span>{bookingLoading ? 'Processing...' : 'Confirm Rental Booking'}</span>
                  </button>
                )
              ) : (
                <Link
                  to="/login"
                  className="w-full flex items-center justify-center space-x-2 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md text-sm font-semibold transition-all duration-200 text-center"
                >
                  <span>Login to Book Ride</span>
                </Link>
              )}
            </form>

          </div>
        </div>

      </div>

    </div>
  );
};

export default VehicleDetails;

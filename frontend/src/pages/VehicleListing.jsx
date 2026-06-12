import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Search, MapPin, Filter, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';

const INDIAN_CITIES = ['Bengaluru', 'Hyderabad', 'Chennai', 'Mumbai', 'Pune', 'Delhi', 'Kolkata', 'Visakhapatnam', 'Vijayawada', 'Mysuru', 'Coimbatore', 'Jaipur', 'Ahmedabad', 'Kochi', 'Nagpur'];
const INDIAN_STATES = ['Karnataka', 'Telangana', 'Tamil Nadu', 'Maharashtra', 'Delhi', 'West Bengal', 'Andhra Pradesh', 'Rajasthan', 'Gujarat', 'Kerala'];

const VehicleListing = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedState, setSelectedState] = useState('');

  const [activeCalculatorVehicle, setActiveCalculatorVehicle] = useState(null);
  const [calculatorDemand, setCalculatorDemand] = useState('Medium');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState(null);

  useEffect(() => { fetchVehicles(); }, [selectedType, selectedCity, selectedState]);

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      setError('');
      let url = '/api/vehicles?status=Available';
      if (selectedType) url += `&type=${selectedType}`;
      if (selectedCity) url += `&city=${selectedCity}`;
      if (selectedState) url += `&state=${selectedState}`;
      const res = await axios.get(url);
      if (res.data.success) {
        let list = res.data.data;
        if (searchTerm) list = list.filter(v => v.name.toLowerCase().includes(searchTerm.toLowerCase()));
        setVehicles(list);
      }
    } catch (err) {
      setError('Failed to fetch vehicle listings. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const openCalculator = (vehicle) => {
    setActiveCalculatorVehicle(vehicle);
    setCalculatorDemand('Medium');
    setAiResult(null);
    fetchPrediction(vehicle, 'Medium');
  };

  const fetchPrediction = async (vehicle, demand) => {
    try {
      setAiLoading(true);
      const res = await axios.post('/api/vehicles/predict-price', {
        vehicleType: vehicle.type,
        location: vehicle.city || vehicle.location,
        demandLevel: demand
      });
      if (res.data.success) setAiResult(res.data.data);
    } catch { /* silent */ }
    finally { setAiLoading(false); }
  };

  const handleDemandChange = (demand) => {
    setCalculatorDemand(demand);
    fetchPrediction(activeCalculatorVehicle, demand);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 transition-colors duration-200">

      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Browse Vehicles</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">All prices shown in Indian Rupees (₹). Find your perfect ride across India.</p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-200/50 dark:border-gray-800/50 shadow-sm mb-8">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div className="col-span-2 md:col-span-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input type="text" placeholder="Search vehicles..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
              className="block w-full pl-9 pr-3 py-2 border border-gray-300 dark:border-gray-800 bg-white dark:bg-gray-900 rounded-xl text-sm dark:text-white" />
          </div>

          <select value={selectedType} onChange={e => setSelectedType(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-800 bg-white dark:bg-gray-900 rounded-xl text-sm dark:text-white">
            <option value="">All Types</option>
            {['Car', 'Bike', 'SUV', 'Scooter'].map(t => <option key={t}>{t}</option>)}
          </select>

          <select value={selectedState} onChange={e => { setSelectedState(e.target.value); setSelectedCity(''); }}
            className="px-3 py-2 border border-gray-300 dark:border-gray-800 bg-white dark:bg-gray-900 rounded-xl text-sm dark:text-white">
            <option value="">All States</option>
            {INDIAN_STATES.map(s => <option key={s}>{s}</option>)}
          </select>

          <select value={selectedCity} onChange={e => setSelectedCity(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-800 bg-white dark:bg-gray-900 rounded-xl text-sm dark:text-white">
            <option value="">All Cities</option>
            {INDIAN_CITIES.map(c => <option key={c}>{c}</option>)}
          </select>

          <button onClick={fetchVehicles}
            className="flex items-center justify-center space-x-2 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm text-sm font-semibold transition-colors duration-200">
            <Search className="h-4 w-4" /><span>Search</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center space-x-2 p-4 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 rounded-xl border border-red-100 mb-6 text-sm">
          <AlertCircle className="h-5 w-5 flex-shrink-0" /><span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20"><RefreshCw className="h-8 w-8 text-indigo-600 animate-spin" /></div>
      ) : vehicles.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-gray-200 dark:border-gray-800 rounded-3xl bg-white dark:bg-gray-900 p-8">
          <p className="text-gray-500 dark:text-gray-400">No available vehicles found. Try adjusting your filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {vehicles.map((vehicle) => (
            <div key={vehicle._id}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/50 dark:border-gray-800/50 overflow-hidden shadow-sm hover:shadow-md hover:border-indigo-500/30 transition-all duration-200 flex flex-col">
              <div className="relative h-48 bg-gray-100 dark:bg-gray-800 overflow-hidden">
                <img src={vehicle.image || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=500&q=80'} alt={vehicle.name} className="w-full h-full object-cover" />
                <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full text-xxs font-bold bg-white/95 text-gray-800 border border-gray-200 shadow-sm uppercase">{vehicle.type}</span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white line-clamp-1">{vehicle.name}</h3>
                  <div className="mt-2 space-y-1 text-xs text-gray-500 dark:text-gray-400">
                    <span className="flex items-center"><MapPin className="h-3 w-3 mr-1 text-indigo-500" />{vehicle.city}, {vehicle.state}</span>
                    {vehicle.pickupLocation && <span className="text-3xs text-gray-400 truncate block">Pickup: {vehicle.pickupLocation}</span>}
                  </div>
                  <div className="mt-3 flex justify-between items-baseline pt-3 border-t border-gray-100 dark:border-gray-800/40">
                    <span className="text-xxs text-gray-400">Per Day</span>
                    <span className="text-xl font-extrabold text-indigo-600 dark:text-indigo-400">₹{vehicle.pricePerDay.toLocaleString('en-IN')}</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-4">
                  <button onClick={() => openCalculator(vehicle)}
                    className="flex items-center justify-center space-x-1 py-2 rounded-xl text-xxs font-bold bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/30 dark:hover:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 transition-colors">
                    <Sparkles className="h-3.5 w-3.5" /><span>AI Price</span>
                  </button>
                  <Link to={`/vehicles/${vehicle._id}`}
                    className="flex items-center justify-center py-2 rounded-xl text-xxs font-bold bg-gray-900 dark:bg-gray-800 text-white hover:bg-gray-800 transition-colors text-center">
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* AI Price Calculator Modal */}
      {activeCalculatorVehicle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 rounded-3xl max-w-sm w-full p-6 border border-gray-200 dark:border-gray-800 shadow-2xl">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center space-x-2">
              <Sparkles className="h-5 w-5 text-indigo-600 dark:text-indigo-400" /><span>AI Rent-Cost Estimator</span>
            </h3>
            <p className="text-xs text-gray-500 mt-2">
              Predicting price for <strong>{activeCalculatorVehicle.name}</strong> in <strong>{activeCalculatorVehicle.city}</strong>.
            </p>
            <div className="mt-5">
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Demand Level</label>
              <div className="grid grid-cols-3 gap-2">
                {['Low', 'Medium', 'High'].map((lvl) => (
                  <button key={lvl} type="button" onClick={() => handleDemandChange(lvl)}
                    className={`py-2 rounded-xl text-xs font-bold transition-all border ${calculatorDemand === lvl ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-gray-50 dark:bg-gray-900 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-800 hover:bg-gray-100'}`}>
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-5 p-4 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30">
              {aiLoading ? (
                <div className="flex flex-col items-center py-4">
                  <RefreshCw className="h-6 w-6 text-indigo-600 animate-spin" />
                  <span className="text-xxs text-gray-500 mt-2">Calculating with AI model...</span>
                </div>
              ) : aiResult ? (
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-500 dark:text-gray-400">Base Rate</span>
                    <span className="font-semibold text-gray-700 dark:text-gray-300">₹{aiResult.suggestedPrice.toLocaleString('en-IN')}/day</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-medium text-gray-900 dark:text-white">AI Predicted Rate</span>
                    <span className="text-xl font-black text-indigo-600 dark:text-indigo-400">₹{aiResult.predictedPrice.toLocaleString('en-IN')}/day</span>
                  </div>
                  <div className="pt-2 border-t border-indigo-100 dark:border-indigo-900/40 text-3xs text-indigo-500/70 text-center uppercase tracking-wide">{aiResult.source}</div>
                </div>
              ) : (
                <div className="text-center py-4 text-xs text-gray-400">Select demand level to run estimation.</div>
              )}
            </div>
            <button onClick={() => setActiveCalculatorVehicle(null)}
              className="mt-5 w-full py-2.5 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-xl text-xs font-bold transition-all">
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default VehicleListing;

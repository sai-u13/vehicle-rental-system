import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import { Plus, Trash2, MapPin, Tag, RefreshCw, AlertCircle, Sparkles, Check, Clock, Pencil } from 'lucide-react';

// Indian States and their cities
const INDIAN_LOCATIONS = {
  'Karnataka': ['Bengaluru', 'Mysuru', 'Mangaluru', 'Hubli'],
  'Telangana': ['Hyderabad', 'Warangal', 'Nizamabad'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Salem'],
  'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Aurangabad'],
  'Delhi': ['Delhi'],
  'West Bengal': ['Kolkata', 'Siliguri', 'Durgapur'],
  'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada', 'Tirupati', 'Guntur'],
  'Rajasthan': ['Jaipur', 'Udaipur', 'Jodhpur', 'Ajmer'],
  'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot'],
  'Kerala': ['Kochi', 'Thiruvananthapuram', 'Kozhikode', 'Thrissur']
};

// Default images per vehicle type
const defaultImages = {
  Car: 'https://images.unsplash.com/photo-1550355291-bbee04a92027?w=500&q=80',
  Bike: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500&q=80',
  SUV: 'https://images.unsplash.com/photo-1606016159991-dfe4f974be5c?w=500&q=80',
  Scooter: 'https://images.unsplash.com/photo-1599819811279-d5ad9cccf838?w=500&q=80'
};

const OwnerVehicles = () => {
  const routerLocation = useLocation();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingVehicleId, setEditingVehicleId] = useState(null);

  // Form state
  const [name, setName] = useState('');
  const [type, setType] = useState('Car');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [state, setState] = useState('Karnataka');
  const [city, setCity] = useState('Bengaluru');
  const [pickupLocation, setPickupLocation] = useState('');
  const [dropLocation, setDropLocation] = useState('');
  const [pricePerDay, setPricePerDay] = useState('');
  const [image, setImage] = useState('');

  // AI tool state
  const [demandLevel, setDemandLevel] = useState('Medium');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiApplied, setAiApplied] = useState(false);
  const [aiMsg, setAiMsg] = useState('');
  const [formSubmitLoading, setFormSubmitLoading] = useState(false);

  const availableCities = INDIAN_LOCATIONS[state] || [];

  useEffect(() => {
    const params = new URLSearchParams(routerLocation.search);
    if (params.get('add') === 'true') setShowAddForm(true);
    fetchOwnerVehicles();
  }, []);

  // Reset city when state changes
  useEffect(() => {
    const cities = INDIAN_LOCATIONS[state] || [];
    if (!cities.includes(city)) setCity(cities[0] || '');
  }, [state, city]);

  const resetForm = () => {
    setName('');
    setType('Car');
    setVehicleNumber('');
    setState('Karnataka');
    setCity('Bengaluru');
    setPickupLocation('');
    setDropLocation('');
    setPricePerDay('');
    setImage('');
    setDemandLevel('Medium');
    setAiApplied(false);
    setAiMsg('');
    setEditingVehicleId(null);
  };

  const openAddForm = () => {
    resetForm();
    setError('');
    setShowAddForm(true);
  };

  const openEditForm = (vehicle) => {
    setError('');
    setEditingVehicleId(vehicle._id);
    setName(vehicle.name || '');
    setType(vehicle.type || 'Car');
    setVehicleNumber(vehicle.vehicleNumber || '');
    setState(vehicle.state || 'Karnataka');
    setCity(vehicle.city || 'Bengaluru');
    setPickupLocation(vehicle.pickupLocation || '');
    setDropLocation(vehicle.dropLocation || '');
    setPricePerDay(vehicle.pricePerDay || '');
    setImage(vehicle.image || '');
    setAiApplied(false);
    setAiMsg('');
    setShowAddForm(true);
  };

  const closeForm = () => {
    resetForm();
    setShowAddForm(false);
  };

  const fetchOwnerVehicles = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await axios.get('/api/vehicles/owner');
      if (res.data.success) setVehicles(res.data.data);
    } catch (err) {
      setError('Could not retrieve your vehicle fleet.');
    } finally {
      setLoading(false);
    }
  };

  const handlePredictPrice = async () => {
    try {
      setAiLoading(true);
      setAiApplied(false);
      const res = await axios.post('/api/vehicles/predict-price', {
        vehicleType: type,
        location: city,
        demandLevel
      });
      if (res.data.success) {
        const predicted = res.data.data.predictedPrice;
        setPricePerDay(predicted);
        setAiApplied(true);
        setAiMsg(`AI Suggested: ₹${predicted.toLocaleString('en-IN')}/day (${res.data.data.source})`);
      }
    } catch {
      alert('AI pricing service unavailable. Enter price manually.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleDeleteVehicle = async (vehicleId) => {
    if (!window.confirm('Delete this vehicle listing?')) return;
    try {
      await axios.delete(`/api/vehicles/${vehicleId}`);
      fetchOwnerVehicles();
    } catch (err) {
      alert(err.response?.data?.message || 'Deletion failed.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!name || !vehicleNumber || !pricePerDay || !pickupLocation) {
      return setError('Please fill in all required fields including pickup location.');
    }
    try {
      setFormSubmitLoading(true);
      const payload = {
        name, type, vehicleNumber, state, city,
        pickupLocation, dropLocation,
        pricePerDay: parseFloat(pricePerDay),
        image: image || defaultImages[type]
      };

      if (editingVehicleId) {
        await axios.put(`/api/vehicles/${editingVehicleId}`, payload);
      } else {
        await axios.post('/api/vehicles', payload);
      }

      closeForm();
      fetchOwnerVehicles();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save vehicle.');
    } finally {
      setFormSubmitLoading(false);
    }
  };

  const approvalBadge = (status) => {
    const s = {
      Approved: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400',
      Pending: 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400',
      Rejected: 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400'
    };
    return <span className={`px-2 py-0.5 rounded-full text-xxs font-bold ${s[status]}`}>{status}</span>;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 transition-colors duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Manage Fleet</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">New vehicles require admin approval before going live.</p>
        </div>
        <button
          onClick={() => (showAddForm ? closeForm() : openAddForm())}
          className="inline-flex items-center space-x-1.5 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow transition-all"
        >
          <Plus className="h-4 w-4" />
          <span>{showAddForm ? 'View Fleet' : 'Add Vehicle'}</span>
        </button>
      </div>

      {error && (
        <div className="flex items-center space-x-2 p-4 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 rounded-xl border border-red-100 dark:border-red-900/30 text-sm mb-6">
          <AlertCircle className="h-5 w-5 flex-shrink-0" /><span>{error}</span>
        </div>
      )}

      {showAddForm ? (
        <div className="bg-white dark:bg-gray-900 p-8 rounded-3xl border border-gray-200/50 dark:border-gray-800/50 shadow-sm max-w-2xl mx-auto">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
            {editingVehicleId ? 'Edit Vehicle Details' : 'Register New Vehicle'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Vehicle Name *</label>
                <input type="text" required value={name} onChange={e => setName(e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-800 bg-white dark:bg-gray-900 rounded-xl text-sm dark:text-white"
                  placeholder="e.g. Maruti Swift" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Registration No. *</label>
                <input type="text" required value={vehicleNumber} onChange={e => setVehicleNumber(e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-800 bg-white dark:bg-gray-900 rounded-xl text-sm dark:text-white"
                  placeholder="KA-01-MJ-5678" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Vehicle Type</label>
                <select value={type} onChange={e => setType(e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-800 bg-white dark:bg-gray-900 rounded-xl text-sm dark:text-white">
                  {['Car', 'Bike', 'SUV', 'Scooter'].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              {/* State Selector */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">State *</label>
                <select value={state} onChange={e => setState(e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-800 bg-white dark:bg-gray-900 rounded-xl text-sm dark:text-white">
                  {Object.keys(INDIAN_LOCATIONS).map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              {/* City Selector (filtered by state) */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">City *</label>
                <select value={city} onChange={e => setCity(e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-800 bg-white dark:bg-gray-900 rounded-xl text-sm dark:text-white">
                  {availableCities.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div></div>
              {/* Pickup Location */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Pickup Location *</label>
                <input type="text" required value={pickupLocation} onChange={e => setPickupLocation(e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-800 bg-white dark:bg-gray-900 rounded-xl text-sm dark:text-white"
                  placeholder="e.g. Koramangala, Bengaluru" />
              </div>
              {/* Drop Location */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Drop Location</label>
                <input type="text" value={dropLocation} onChange={e => setDropLocation(e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-800 bg-white dark:bg-gray-900 rounded-xl text-sm dark:text-white"
                  placeholder="e.g. Indiranagar, Bengaluru" />
              </div>
            </div>

            {/* AI Price Advisor */}
            <div className="p-5 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30 rounded-2xl space-y-3">
              <h3 className="text-xs font-bold text-indigo-700 dark:text-indigo-400 flex items-center space-x-1.5">
                <Sparkles className="h-4 w-4" /><span>AI Price Advisor (₹ INR)</span>
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <select value={demandLevel} onChange={e => setDemandLevel(e.target.value)}
                  className="block w-full px-3 py-1.5 border border-indigo-200 dark:border-indigo-900 bg-white dark:bg-gray-950 rounded-xl text-xs dark:text-white">
                  <option value="Low">Low Demand</option>
                  <option value="Medium">Medium Demand</option>
                  <option value="High">High Demand</option>
                </select>
                <button type="button" onClick={handlePredictPrice} disabled={aiLoading}
                  className="flex items-center justify-center space-x-1 py-2 px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold disabled:opacity-50">
                  {aiLoading ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                  <span>Get Recommended Price</span>
                </button>
              </div>
              {aiMsg && (
                <div className="flex items-center space-x-1.5 text-xxs text-indigo-700 dark:text-indigo-300 font-semibold">
                  <Check className="h-3.5 w-3.5 text-emerald-500" /><span>{aiMsg}</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Price per Day (₹) *</label>
                <input type="number" required min="1" value={pricePerDay} onChange={e => setPricePerDay(e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-800 bg-white dark:bg-gray-900 rounded-xl text-sm dark:text-white"
                  placeholder="1500" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Image URL</label>
                <input type="text" value={image} onChange={e => setImage(e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-800 bg-white dark:bg-gray-900 rounded-xl text-sm dark:text-white"
                  placeholder="https://..." />
              </div>
            </div>

            <div className="text-xxs text-amber-600 dark:text-amber-400 flex items-center space-x-1.5 bg-amber-50 dark:bg-amber-950/20 p-3 rounded-xl border border-amber-200/50">
              <Clock className="h-4 w-4 flex-shrink-0" />
              <span>Your listing will be reviewed by admin before it goes live to customers.</span>
            </div>

            <div className="flex justify-end space-x-3 pt-2">
              <button type="button" onClick={closeForm}
                className="px-5 py-2.5 border border-gray-300 dark:border-gray-800 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-900">
                Cancel
              </button>
              <button type="submit" disabled={formSubmitLoading}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow disabled:opacity-50">
                {formSubmitLoading ? 'Saving...' : editingVehicleId ? 'Save Changes' : 'Submit for Approval'}
              </button>
            </div>
          </form>
        </div>
      ) : loading ? (
        <div className="flex justify-center py-20"><RefreshCw className="h-8 w-8 text-indigo-600 animate-spin" /></div>
      ) : vehicles.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-gray-200 dark:border-gray-800 rounded-3xl bg-white dark:bg-gray-900 p-8">
          <p className="text-gray-500 dark:text-gray-400 mb-6">No vehicles listed yet.</p>
          <button onClick={openAddForm} className="inline-flex items-center px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow transition-all">
            Add First Vehicle
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {vehicles.map((v) => (
            <div key={v._id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/50 dark:border-gray-800/50 overflow-hidden shadow-sm flex flex-col">
              <div className="relative h-44 bg-gray-100 dark:bg-gray-800 overflow-hidden">
                <img src={v.image || defaultImages[v.type]} alt={v.name} className="w-full h-full object-cover" />
                <span className="absolute top-3 left-3 px-2 py-0.5 rounded-full text-xxs font-bold bg-white/95 text-gray-800 border border-gray-200 shadow-sm uppercase">{v.type}</span>
                <div className="absolute top-3 right-3">{approvalBadge(v.approvalStatus)}</div>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white line-clamp-1">{v.name}</h3>
                  <div className="mt-2 space-y-1 text-xs text-gray-500 dark:text-gray-400">
                    <span className="flex items-center"><MapPin className="h-3 w-3 mr-1 text-indigo-500" />{v.city}, {v.state}</span>
                    {v.pickupLocation && <span className="flex items-center"><Tag className="h-3 w-3 mr-1 text-indigo-500" />Pickup: {v.pickupLocation}</span>}
                    <span className="text-gray-400 font-mono text-3xs">{v.vehicleNumber}</span>
                  </div>
                  <div className="mt-3 flex justify-between items-baseline pt-3 border-t border-gray-100 dark:border-gray-800/40">
                    <span className="text-xxs text-gray-400">Per Day</span>
                    <span className="text-lg font-extrabold text-indigo-600 dark:text-indigo-400">₹{v.pricePerDay.toLocaleString('en-IN')}</span>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button onClick={() => openEditForm(v)}
                    className="flex items-center justify-center space-x-1.5 py-2 rounded-xl text-xxs font-bold text-indigo-600 border border-indigo-200 dark:border-indigo-950 hover:bg-indigo-50 dark:hover:bg-indigo-950/20 transition-colors">
                    <Pencil className="h-4 w-4" /><span>Edit</span>
                  </button>
                  <button onClick={() => handleDeleteVehicle(v._id)}
                    className="flex items-center justify-center space-x-1.5 py-2 rounded-xl text-xxs font-bold text-red-600 border border-red-200 dark:border-red-950 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors">
                    <Trash2 className="h-4 w-4" /><span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OwnerVehicles;

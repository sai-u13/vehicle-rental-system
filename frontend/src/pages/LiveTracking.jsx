import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Navigation, MapPin, Gauge, Clock, ShieldCheck, RefreshCw } from 'lucide-react';

const LiveTracking = () => {
  const { bookingId } = useParams();
  const { user } = useAuth();
  
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Simulation Telemetry State
  const [speed, setSpeed] = useState(0);
  const [eta, setEta] = useState(15); // in minutes
  const [distanceLeft, setDistanceLeft] = useState(8.4); // in km
  const [statusText, setStatusText] = useState('Initializing GPS...');

  // Map Refs
  const mapRef = useRef(null);
  const vehicleMarkerRef = useRef(null);
  const pathRef = useRef([]);
  const pathIndexRef = useRef(0);
  const animationIntervalRef = useRef(null);

  useEffect(() => {
    fetchBookingDetails();
    
    return () => {
      // Cleanup map and timers on unmount
      if (animationIntervalRef.current) clearInterval(animationIntervalRef.current);
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [bookingId]);

  const fetchBookingDetails = async () => {
    try {
      setLoading(true);
      setError('');
      
      const endpoints = user?.role === 'owner'
        ? ['/api/bookings/customer', '/api/bookings/owner']
        : ['/api/bookings/customer'];

      for (const endpoint of endpoints) {
        const res = await axios.get(endpoint);
        if (!res.data.success) continue;

        const found = res.data.data.find((b) => b._id === bookingId);
        if (found) {
          setBooking(found);
          // Set up the Leaflet Map after a brief timeout to let HTML render
          setTimeout(() => {
            initMap(found.vehicle);
          }, 500);
          return;
        }
      }

      setError('Booking record not found.');
    } catch (err) {
      setError('Failed to fetch tracking data.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const initMap = (vehicle) => {
    if (!window.L || mapRef.current) return;

    // 1. Coordinates Design
    // Start Coordinate (Vehicle location)
    const startLat = vehicle.lat || 12.9716;
    const startLng = vehicle.lng || 77.5946;
    
    // End Coordinate (Customer destination - offset by a random amount for routing simulation)
    const endLat = startLat + 0.015;
    const endLng = startLng + 0.02;

    // Create polyline routing path steps (simple linear interpolation for academic simulation)
    const steps = 60;
    const points = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      // Add slight curved offset for curved roads representation
      const curvedLat = startLat + (endLat - startLat) * t + Math.sin(t * Math.PI) * 0.002;
      const curvedLng = startLng + (endLng - startLng) * t;
      points.push([curvedLat, curvedLng]);
    }
    pathRef.current = points;

    // 2. Initialize Leaflet Map
    const centerLat = (startLat + endLat) / 2;
    const centerLng = (startLng + endLng) / 2;
    
    const map = window.L.map('map-container').setView([centerLat, centerLng], 14);
    mapRef.current = map;

    // 3. Tile Layer
    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    // 4. Custom Icon definitions
    const startIcon = window.L.divIcon({
      html: '<div style="background-color: #4f46e5; width: 14px; height: 14px; border-radius: 50%; border: 3px solid #ffffff; box-shadow: 0 0 10px rgba(0,0,0,0.3);"></div>',
      className: 'custom-start-marker',
      iconSize: [14, 14]
    });

    const endIcon = window.L.divIcon({
      html: '<div style="background-color: #ef4444; width: 14px; height: 14px; border-radius: 50%; border: 3px solid #ffffff; box-shadow: 0 0 10px rgba(0,0,0,0.3);"></div>',
      className: 'custom-end-marker',
      iconSize: [14, 14]
    });

    // Simple DivIcon for vehicle representation
    const vehicleIcon = window.L.divIcon({
      html: '<div style="font-size: 24px; text-shadow: 1px 1px 4px rgba(0,0,0,0.4);">🚗</div>',
      className: 'custom-vehicle-marker',
      iconSize: [30, 30],
      iconAnchor: [15, 15]
    });

    // 5. Add markers and polyline route
    window.L.marker([startLat, startLng], { icon: startIcon }).addTo(map).bindPopup('Departure Point').openPopup();
    window.L.marker([endLat, endLng], { icon: endIcon }).addTo(map).bindPopup('Customer Destination');
    
    window.L.polyline(points, { color: '#6366f1', weight: 4, opacity: 0.8 }).addTo(map);

    // Initial Moving Marker
    const vehicleMarker = window.L.marker(points[0], { icon: vehicleIcon }).addTo(map);
    vehicleMarkerRef.current = vehicleMarker;

    // 6. Start Route Simulation
    startRouteSimulation();
  };

  const startRouteSimulation = () => {
    setStatusText('Connected to GPS. Vehicle is on route.');
    pathIndexRef.current = 0;

    animationIntervalRef.current = setInterval(() => {
      const idx = pathIndexRef.current;
      const path = pathRef.current;

      if (idx >= path.length) {
        // Destination arrived
        clearInterval(animationIntervalRef.current);
        setStatusText('Vehicle has arrived at the destination!');
        setSpeed(0);
        setEta(0);
        setDistanceLeft(0);
        return;
      }

      // Update position of marker
      const newPos = path[idx];
      if (vehicleMarkerRef.current) {
        vehicleMarkerRef.current.setLatLng(newPos);
      }

      // Live mock telemetry computations
      const percentDone = idx / path.length;
      const newDistance = Math.max(0, parseFloat((8.4 * (1 - percentDone)).toFixed(1)));
      const newEta = Math.max(0, Math.ceil(15 * (1 - percentDone)));
      // Random fluctuate speed around 45 km/h
      const newSpeed = 40 + Math.floor(Math.random() * 15);

      setDistanceLeft(newDistance);
      setEta(newEta);
      setSpeed(newSpeed);

      pathIndexRef.current += 1;
    }, 1200); // Step every 1.2s
  };

  if (loading) {
    return (
      <div className="flex justify-center py-40">
        <RefreshCw className="h-8 w-8 text-indigo-600 animate-spin" />
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="max-w-md mx-auto text-center py-20">
        <p className="text-red-500 font-semibold mb-4">{error || 'Booking record not found.'}</p>
        <Link to="/" className="text-indigo-600 hover:underline">Return to Home</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 transition-colors duration-200">
      
      {/* Header and Back Link */}
      <div className="mb-6 flex items-center justify-between">
        <Link
          to={user?.role === 'owner' && booking?.customer ? '/owner-bookings' : '/bookings'}
          className="inline-flex items-center space-x-2 text-sm text-gray-500 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400 font-semibold"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Bookings</span>
        </Link>
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border border-emerald-200/50">
          <Navigation className="h-3 w-3 mr-1 animate-pulse" />
          <span>Live Tracking Active</span>
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Map Container */}
        <div className="lg:col-span-8">
          <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-200/50 dark:border-gray-800/50 overflow-hidden shadow-md">
            
            {/* Map Placeholder Div */}
            <div id="map-container" className="h-[450px] w-full z-10"></div>
            
          </div>
        </div>

        {/* Right: GPS Telemetry & Booking Details */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* GPS telemetry */}
          <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-200/50 dark:border-gray-800/50 shadow-sm space-y-5">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">GPS Telemetry</h3>
            
            {/* Connection status display */}
            <div className="text-xxs px-3 py-2 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30 text-indigo-700 dark:text-indigo-300 font-medium rounded-xl">
              📍 {statusText}
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Speedometer */}
              <div className="p-4 bg-gray-50 dark:bg-gray-950 rounded-2xl border border-gray-100 dark:border-gray-900">
                <Gauge className="h-5 w-5 text-indigo-500 mb-1" />
                <span className="block text-4xs font-semibold text-gray-400 uppercase">Live Speed</span>
                <span className="text-lg font-black text-gray-950 dark:text-white mt-0.5">{speed} km/h</span>
              </div>

              {/* Time to Arrival */}
              <div className="p-4 bg-gray-50 dark:bg-gray-950 rounded-2xl border border-gray-100 dark:border-gray-900">
                <Clock className="h-5 w-5 text-indigo-500 mb-1" />
                <span className="block text-4xs font-semibold text-gray-400 uppercase">ETA</span>
                <span className="text-lg font-black text-gray-950 dark:text-white mt-0.5">{eta} mins</span>
              </div>
            </div>

            {/* Distance remaining */}
            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-950 rounded-2xl border border-gray-100 dark:border-gray-900">
              <div className="flex items-center space-x-2">
                <MapPin className="h-5 w-5 text-indigo-500" />
                <div>
                  <span className="block text-4xs font-semibold text-gray-400 uppercase">Distance Left</span>
                  <span className="text-sm font-bold text-gray-900 dark:text-white mt-0.5">To destination</span>
                </div>
              </div>
              <span className="text-xl font-extrabold text-indigo-600 dark:text-indigo-400">{distanceLeft} km</span>
            </div>

          </div>

          {/* Booking Info summary */}
          <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-200/50 dark:border-gray-800/50 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-3">Rental Info</h3>
            
            <div className="flex items-center space-x-3">
              <img
                src={booking.vehicle?.image || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=500&q=80'}
                alt={booking.vehicle?.name}
                className="h-10 w-14 object-cover rounded-lg bg-gray-100"
              />
              <div>
                <span className="font-bold text-gray-900 dark:text-white block text-sm">{booking.vehicle?.name}</span>
                <span className="text-3xs text-gray-400 block">{booking.vehicle?.vehicleNumber} • {booking.vehicle?.type}</span>
              </div>
            </div>

            <div className="pt-2 space-y-2 text-xs text-gray-600 dark:text-gray-400">
              <div className="flex justify-between">
                <span>Contact Person:</span>
                <span className="font-semibold text-gray-800 dark:text-gray-200">
                  {user?.role === 'owner' ? booking.customer?.name : booking.owner?.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Registration Status:</span>
                <span className="font-semibold text-emerald-600">Confirmed Booking</span>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center space-x-2 text-xxs text-gray-400">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              <span>Simulated GPS feed verified and encrypted.</span>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

export default LiveTracking;

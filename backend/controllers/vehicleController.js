const Vehicle = require('../models/Vehicle');
const axios = require('axios');

// Indian city coordinates lookup
const indianCityCoords = {
  'Bengaluru': { lat: 12.9716, lng: 77.5946 },
  'Hyderabad': { lat: 17.3850, lng: 78.4867 },
  'Chennai': { lat: 13.0827, lng: 80.2707 },
  'Mumbai': { lat: 19.0760, lng: 72.8777 },
  'Pune': { lat: 18.5204, lng: 73.8567 },
  'Delhi': { lat: 28.6139, lng: 77.2090 },
  'Kolkata': { lat: 22.5726, lng: 88.3639 },
  'Visakhapatnam': { lat: 17.6868, lng: 83.2185 },
  'Vijayawada': { lat: 16.5062, lng: 80.6480 },
  'Mysuru': { lat: 12.2958, lng: 76.6394 },
  'Coimbatore': { lat: 11.0168, lng: 76.9558 },
  'Jaipur': { lat: 26.9124, lng: 75.7873 },
  'Ahmedabad': { lat: 23.0225, lng: 72.5714 },
  'Kochi': { lat: 9.9312, lng: 76.2673 },
  'Nagpur': { lat: 21.1458, lng: 79.0882 }
};

// Indian pricing (INR per day)
const indianBasePrices = {
  'Scooter': 300,
  'Bike': 600,
  'Car': 1500,
  'SUV': 3500
};

const indianLocationMultipliers = {
  'Mumbai': 1.5,
  'Delhi': 1.4,
  'Bengaluru': 1.3,
  'Chennai': 1.2,
  'Hyderabad': 1.2,
  'Pune': 1.1,
  'Kolkata': 1.1,
  'Kochi': 1.1,
  'Jaipur': 1.0,
  'Ahmedabad': 1.0,
  'Visakhapatnam': 0.95,
  'Vijayawada': 0.9,
  'Mysuru': 0.9,
  'Coimbatore': 0.9,
  'Nagpur': 0.85
};

const demandMultipliers = {
  'Low': 0.8,
  'Medium': 1.0,
  'High': 1.4
};

// Helper function to query Flask AI server with local INR fallback
const getAIPrediction = async (vehicleType, city, demandLevel) => {
  const aiUrl = `${process.env.AI_SERVICE_URL || 'http://localhost:5000'}/predict`;
  try {
    const response = await axios.post(aiUrl, {
      vehicleType,
      location: city,
      demandLevel
    }, { timeout: 2000 });

    if (response.data && response.data.status === 'success') {
      // Scale to INR (multiply USD by ~83)
      const predictedINR = Math.round(response.data.predictedPrice * 83);
      const suggestedINR = Math.round(response.data.suggestedPrice * 83);
      return {
        predictedPrice: predictedINR,
        suggestedPrice: suggestedINR,
        isFallback: false,
        source: 'Python ML Service (Scikit-Learn) — INR Pricing'
      };
    }
  } catch (error) {
    // Silent fallback
  }

  // Indian INR heuristic fallback
  const base = indianBasePrices[vehicleType] || 1500;
  const locMult = indianLocationMultipliers[city] || 1.0;
  const demMult = demandMultipliers[demandLevel] || 1.0;
  const finalPrice = Math.round(base * locMult * demMult);

  return {
    predictedPrice: finalPrice,
    suggestedPrice: base,
    isFallback: true,
    source: 'Local Node.js Pricing Engine (INR)'
  };
};

// @desc    Get AI Price Prediction (INR)
// @route   POST /api/vehicles/predict-price
// @access  Private
exports.predictPrice = async (req, res) => {
  try {
    const { vehicleType, location, demandLevel } = req.body;
    if (!vehicleType || !location || !demandLevel) {
      return res.status(400).json({ success: false, message: 'Please provide vehicleType, location, and demandLevel' });
    }
    const aiResult = await getAIPrediction(vehicleType, location, demandLevel);
    res.status(200).json({ success: true, data: aiResult });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get all available vehicles
// @route   GET /api/vehicles
// @access  Public
exports.getVehicles = async (req, res) => {
  try {
    const { type, city, state, status } = req.query;
    const queryObj = { approvalStatus: 'Approved' };

    if (type) queryObj.type = type;
    if (city) queryObj.city = new RegExp(city, 'i');
    if (state) queryObj.state = new RegExp(state, 'i');
    if (status) {
      queryObj.availabilityStatus = status;
    } else {
      queryObj.availabilityStatus = 'Available';
    }

    const vehicles = await Vehicle.find(queryObj).populate({ path: 'owner', select: 'name email' });
    res.status(200).json({ success: true, count: vehicles.length, data: vehicles });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get owner's vehicles
// @route   GET /api/vehicles/owner
// @access  Private (Owner only)
exports.getOwnerVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.find({ owner: req.user.id });
    res.status(200).json({ success: true, count: vehicles.length, data: vehicles });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get single vehicle details
// @route   GET /api/vehicles/:id
// @access  Public
exports.getVehicleById = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id).populate({ path: 'owner', select: 'name email' });
    if (!vehicle) return res.status(404).json({ success: false, message: 'Vehicle not found' });
    res.status(200).json({ success: true, data: vehicle });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Invalid ID format' });
  }
};

// @desc    Create a new vehicle
// @route   POST /api/vehicles
// @access  Private (Owner only)
exports.createVehicle = async (req, res) => {
  try {
    req.body.owner = req.user.id;
    req.body.approvalStatus = 'Pending'; // Requires admin approval
    if (req.body.vehicleNumber) {
      req.body.vehicleNumber = req.body.vehicleNumber.toUpperCase().trim();
    }

    const city = req.body.city;
    req.body.location = `${req.body.city}, ${req.body.state}`;

    if (indianCityCoords[city]) {
      req.body.lat = indianCityCoords[city].lat + (Math.random() - 0.5) * 0.02;
      req.body.lng = indianCityCoords[city].lng + (Math.random() - 0.5) * 0.02;
    } else {
      req.body.lat = 12.9716;
      req.body.lng = 77.5946;
    }

    const vehicle = await Vehicle.create(req.body);
    res.status(201).json({ success: true, data: vehicle });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc    Update a vehicle
// @route   PUT /api/vehicles/:id
// @access  Private (Owner only)
exports.updateVehicle = async (req, res) => {
  try {
    if (req.body.vehicleNumber) {
      req.body.vehicleNumber = req.body.vehicleNumber.toUpperCase().trim();
    }
    req.body.approvalStatus = 'Pending';
    let vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) return res.status(404).json({ success: false, message: 'Vehicle not found' });
    if (vehicle.owner.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized to update this vehicle' });
    }
    vehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.status(200).json({ success: true, data: vehicle });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc    Delete a vehicle
// @route   DELETE /api/vehicles/:id
// @access  Private (Owner only)
exports.deleteVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) return res.status(404).json({ success: false, message: 'Vehicle not found' });
    if (vehicle.owner.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized to delete this vehicle' });
    }
    await Vehicle.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

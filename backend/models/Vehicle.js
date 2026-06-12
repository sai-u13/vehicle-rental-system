const mongoose = require('mongoose');

const VehicleSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a vehicle name'],
    trim: true
  },
  type: {
    type: String,
    required: [true, 'Please specify vehicle type'],
    enum: ['Car', 'Bike', 'SUV', 'Scooter']
  },
  vehicleNumber: {
    type: String,
    required: [true, 'Please add a vehicle registration number'],
    unique: true,
    trim: true,
    uppercase: true,
    match: [
      /^[A-Z]{2}-?\d{1,2}-?[A-Z]{1,3}-?\d{1,4}$/,
      'Please add a valid Indian vehicle registration number, for example KA-01-MJ-5678'
    ]
  },
  // Indian Location Fields
  state: {
    type: String,
    required: [true, 'Please select a state']
  },
  city: {
    type: String,
    required: [true, 'Please select a city']
  },
  location: {
    type: String, // Kept for backward compatibility / display label
    required: false
  },
  pickupLocation: {
    type: String,
    required: [true, 'Please enter a pickup location address'],
    default: ''
  },
  dropLocation: {
    type: String,
    required: false,
    default: ''
  },
  lat: {
    type: Number,
    required: true,
    default: 12.9716 // Default Bengaluru
  },
  lng: {
    type: Number,
    required: true,
    default: 77.5946 // Default Bengaluru
  },
  availabilityStatus: {
    type: String,
    enum: ['Available', 'Rented', 'Maintenance'],
    default: 'Available'
  },
  // Admin approval workflow
  approvalStatus: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected'],
    default: 'Pending'
  },
  // Price in Indian Rupees (₹)
  pricePerDay: {
    type: Number,
    required: [true, 'Please specify the rental price per day (in ₹)']
  },
  image: {
    type: String,
    required: false,
    default: ''
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Vehicle', VehicleSchema);

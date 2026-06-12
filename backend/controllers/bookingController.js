const Booking = require('../models/Booking');
const Vehicle = require('../models/Vehicle');

// @desc    Create a booking
// @route   POST /api/bookings
// @access  Private (Customer and Owner)
exports.createBooking = async (req, res) => {
  try {
    const { vehicleId, startDate, endDate } = req.body;

    if (!vehicleId || !startDate || !endDate) {
      return res.status(400).json({ success: false, message: 'Please provide vehicleId, startDate, and endDate' });
    }

    // Verify vehicle exists and is available
    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }

    if (vehicle.availabilityStatus !== 'Available') {
      return res.status(400).json({ success: false, message: 'Vehicle is currently not available for rental' });
    }

    if (vehicle.owner.toString() === req.user.id) {
      return res.status(400).json({ success: false, message: 'You cannot book your own vehicle' });
    }

    // Calculate total amount
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    // Check if dates are valid
    if (start >= end) {
      return res.status(400).json({ success: false, message: 'End date must be after start date' });
    }

    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1; // Minimum 1 day
    const totalAmount = diffDays * vehicle.pricePerDay;

    // Create booking (initially Pending)
    const booking = await Booking.create({
      vehicle: vehicleId,
      customer: req.user.id,
      owner: vehicle.owner,
      startDate,
      endDate,
      totalAmount,
      status: 'Pending'
    });

    res.status(201).json({
      success: true,
      data: booking
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get customer bookings
// @route   GET /api/bookings/customer
// @access  Private (Customer and Owner)
exports.getCustomerBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ customer: req.user.id })
      .populate({
        path: 'vehicle',
        select: 'name type vehicleNumber location lat lng pricePerDay image'
      })
      .populate({
        path: 'owner',
        select: 'name email'
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get owner bookings
// @route   GET /api/bookings/owner
// @access  Private (Owner only)
exports.getOwnerBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ owner: req.user.id })
      .populate({
        path: 'vehicle',
        select: 'name type vehicleNumber location lat lng pricePerDay image'
      })
      .populate({
        path: 'customer',
        select: 'name email'
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Update booking status (Confirm, Complete, Cancel)
// @route   PUT /api/bookings/:id/status
// @access  Private
exports.updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Confirmed', 'Completed', 'Cancelled'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status update. Must be Confirmed, Completed, or Cancelled' });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const isOwner = booking.owner.toString() === req.user.id;
    const isCustomer = booking.customer.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    // Authorization checks
    if (status === 'Confirmed' && !isOwner && !isAdmin) {
      return res.status(401).json({ success: false, message: 'Only the vehicle owner or admin can confirm a booking' });
    }
    if (status === 'Completed' && !isOwner && !isAdmin) {
      return res.status(401).json({ success: false, message: 'Only the vehicle owner or admin can complete a booking' });
    }
    if (status === 'Cancelled' && !isOwner && !isCustomer && !isAdmin) {
      return res.status(401).json({ success: false, message: 'Not authorized to cancel this booking' });
    }

    booking.status = status;
    await booking.save();

    // Side effects on Vehicle status
    const vehicle = await Vehicle.findById(booking.vehicle);
    if (vehicle) {
      if (status === 'Confirmed') {
        vehicle.availabilityStatus = 'Rented';
      } else if (status === 'Completed' || status === 'Cancelled') {
        vehicle.availabilityStatus = 'Available';
      }
      await vehicle.save();
    }

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

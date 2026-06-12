const express = require('express');
const {
  createBooking,
  getCustomerBookings,
  getOwnerBookings,
  updateBookingStatus
} = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect); // All booking routes require authentication

router.post('/', authorize('customer', 'owner'), createBooking);
router.get('/customer', authorize('customer', 'owner'), getCustomerBookings);
router.get('/owner', authorize('owner'), getOwnerBookings);
router.put('/:id/status', updateBookingStatus);

module.exports = router;

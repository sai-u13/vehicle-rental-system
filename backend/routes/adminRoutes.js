const express = require('express');
const {
  getStats,
  getAllUsers,
  getAllOwners,
  getAllVehicles,
  approveVehicle,
  rejectVehicle,
  adminDeleteVehicle,
  deleteUser,
  getAllBookings
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All admin routes require authentication and admin role
router.use(protect, authorize('admin'));

router.get('/stats', getStats);
router.get('/users', getAllUsers);
router.get('/owners', getAllOwners);
router.get('/vehicles', getAllVehicles);
router.put('/vehicles/:id/approve', approveVehicle);
router.put('/vehicles/:id/reject', rejectVehicle);
router.delete('/vehicles/:id', adminDeleteVehicle);
router.delete('/users/:id', deleteUser);
router.get('/bookings', getAllBookings);

module.exports = router;

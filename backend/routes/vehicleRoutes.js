const express = require('express');
const {
  getVehicles,
  getOwnerVehicles,
  getVehicleById,
  createVehicle,
  updateVehicle,
  deleteVehicle,
  predictPrice
} = require('../controllers/vehicleController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.route('/')
  .get(getVehicles)
  .post(protect, authorize('owner'), createVehicle);

router.get('/owner', protect, authorize('owner'), getOwnerVehicles);
router.post('/predict-price', protect, predictPrice);

router.route('/:id')
  .get(getVehicleById)
  .put(protect, authorize('owner'), updateVehicle)
  .delete(protect, authorize('owner'), deleteVehicle);

module.exports = router;

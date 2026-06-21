const express = require('express');
const {
  generateTrip,
  saveTrip,
  getUserTrips,
  getTripById,
  deleteTrip,
  updateTrip,
  regenerateDay,
  generatePacking,
} = require('../controllers/tripController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// All trip routes are protected with JWT
router.use(protect);

router.post('/generate', generateTrip);
router.post('/create', saveTrip);
router.route('/')
  .post(saveTrip)
  .get(getUserTrips);

router.post('/:id/regenerate-day', regenerateDay);
router.post('/:id/generate-packing', generatePacking);

router.route('/:id')
  .get(getTripById)
  .put(updateTrip)
  .delete(deleteTrip);

module.exports = router;

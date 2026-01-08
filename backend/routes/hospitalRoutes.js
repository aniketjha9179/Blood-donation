const express = require('express');
const router = express.Router();
const {
    getProfile,
    createBloodRequest,
    getMyRequests,
    updateRequestStatus,
    confirmDonation,
    getDashboardStats
} = require('../controllers/hospitalController');
const { protect, hospitalOnly } = require('../middleware/authMiddleware');

router.use(protect); // All routes below are protected
router.use(hospitalOnly); // All routes below are for hospitals only

router.get('/profile', getProfile);
router.post('/request', createBloodRequest);
router.get('/requests', getMyRequests);
router.put('/request/:id/status', updateRequestStatus);
router.post('/confirm-donation', confirmDonation);
router.get('/dashboard', getDashboardStats);

module.exports = router;

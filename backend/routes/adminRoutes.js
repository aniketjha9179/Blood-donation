const express = require('express');
const router = express.Router();
const {
    getHospitals,
    verifyHospital,
    getStats
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.use(protect);
router.use(adminOnly);

router.get('/hospitals', getHospitals);
router.put('/hospital/:id/verify', verifyHospital);
router.get('/stats', getStats);

module.exports = router;

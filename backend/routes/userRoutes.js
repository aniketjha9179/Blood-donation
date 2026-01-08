const express = require('express');
const router = express.Router();
const {
    getProfile,
    getFeed,
    checkEligibility,
    acceptRequest,
    getHistory
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect); // All routes below are protected (User role check can be added if strict)

// Since 'protect' middleware just checks for valid token, we might want to ensure it's a 'user' role
// But since data is user-specifc via req.user.id, it's generally safe. 
// Can add a userOnly middleware if needed, but keeping it simple for now.

router.get('/profile', getProfile);
router.get('/feed', getFeed);
router.get('/eligibility', checkEligibility);
router.post('/request/:id/accept', acceptRequest);
router.get('/history', getHistory);

module.exports = router;

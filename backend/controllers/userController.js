const User = require('../models/User');
const BloodRequest = require('../models/BloodRequest');
const Donation = require('../models/Donation');

// @desc    Get user profile (includes history implicitly via 'donations' population if needed, but we'll do separate)
// @route   GET /api/user/profile
// @access  Private (User)
const getProfile = async (req, res) => {
    const user = await User.findById(req.user.id).select('-password');
    if (user) {
        res.json(user);
    } else {
        res.status(404).json({ message: 'User not found' });
    }
};

// @desc    Get blood request feed
// @route   GET /api/user/feed
// @access  Private (User)
const getFeed = async (req, res) => {
    // Optional filters: bloodGroup, location (text match for now)
    const { bloodGroup, location } = req.query;

    let query = { status: 'Active' };

    if (bloodGroup) {
        query.bloodGroup = bloodGroup;
    }

    if (location) {
        // Simple regex match for location
        query.patientLocation = { $regex: location, $options: 'i' };
    }

    // TODO: Implement "Nearby" logic using strict GeoJSON later if coordinates provided

    const requests = await BloodRequest.find(query)
        .populate('hospital', 'name address contact')
        .sort('-createdAt');

    res.json(requests);
};

// @desc    Check eligibility
// @route   GET /api/user/eligibility
// @access  Private (User)
const checkEligibility = async (req, res) => {
    const user = await User.findById(req.user.id);

    if (!user.lastDonationDate) {
        return res.json({ eligible: true, message: 'You are eligible to donate.' });
    }

    const lastDate = new Date(user.lastDonationDate);
    const today = new Date();
    const diffTime = Math.abs(today - lastDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    let requiredGap = 90; // Default Male
    if (user.gender === 'Female') requiredGap = 120;

    if (diffDays >= requiredGap) {
        res.json({ eligible: true, message: 'You are eligible to donate.' });
    } else {
        const daysRemaining = requiredGap - diffDays;
        res.json({
            eligible: false,
            message: `You are not eligible yet. Please wait ${daysRemaining} more days.`,
            daysRemaining
        });
    }
};

// @desc    Accept a request (I Can Donate)
// @route   POST /api/user/request/:id/accept
// @access  Private (User)
const acceptRequest = async (req, res) => {
    // 1. Check eligibility first
    const user = await User.findById(req.user.id);
    // ... duplicate eligibility logic or abstract it ...
    // For now, let's just check raw dates again
    if (user.lastDonationDate) {
        const lastDate = new Date(user.lastDonationDate);
        const today = new Date();
        const diffDays = Math.ceil(Math.abs(today - lastDate) / (1000 * 60 * 60 * 24));
        let requiredGap = user.gender === 'Female' ? 120 : 90;
        if (diffDays < requiredGap) {
            return res.status(400).json({ message: 'You are not eligible to donate yet.' });
        }
    }

    // 2. Notify Hospital (In real app, trigger push notif)
    // For this backend, we might just return success or create a "PotentialDonor" record? 
    // The prompt says "Hospital accepts/rejects based on need".
    // This implies an intermediate state. 
    // Let's creating a Pending Donation record?

    const request = await BloodRequest.findById(req.params.id);
    if (!request || request.status !== 'Active') {
        return res.status(400).json({ message: 'Request is not active' });
    }

    // Check if already responded?
    // Skip for MVP simplicity

    // Verify hospital exists
    // Send info to hospital - Logic: Maybe add to a "responses" array in Request?
    // Or create a Donation with status 'Pending'

    // Let's create a Donation record as "Pending" -> This shows up in Hospital Dashboard
    const donation = await Donation.create({
        donor: req.user.id,
        request: request._id,
        hospital: request.hospital,
        status: 'Pending',
    });

    res.json({ message: 'Hospital notified. Please wait for their confirmation.', donationId: donation._id });
};

// @desc    Get donation history
// @route   GET /api/user/history
// @access  Private (User)
const getHistory = async (req, res) => {
    const history = await Donation.find({ donor: req.user.id })
        .populate('hospital', 'name')
        .populate('request', 'bloodGroup type')
        .sort('-createdAt');

    res.json(history);
};

module.exports = {
    getProfile,
    getFeed,
    checkEligibility,
    acceptRequest,
    getHistory
};

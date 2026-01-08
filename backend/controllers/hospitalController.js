const Hospital = require('../models/Hospital');
const BloodRequest = require('../models/BloodRequest');
const Donation = require('../models/Donation');
const User = require('../models/User');
const { sendNotification } = require('../utils/notificationService');

// @desc    Get hospital profile
// @route   GET /api/hospital/profile
// @access  Private (Hospital)
const getProfile = async (req, res) => {
    const hospital = await Hospital.findById(req.user.id).select('-password');
    if (hospital) {
        res.json(hospital);
    } else {
        res.status(404).json({ message: 'Hospital not found' });
    }
};

// @desc    Create a blood request
// @route   POST /api/hospital/request
// @access  Private (Hospital)
const createBloodRequest = async (req, res) => {
    const { bloodGroup, units, type, patientLocation, validUntil } = req.body;

    if (!bloodGroup || !units || !patientLocation || !validUntil) {
        return res.status(400).json({ message: 'Please add all required fields' });
    }

    const request = await BloodRequest.create({
        hospital: req.user.id,
        bloodGroup,
        units,
        type,
        patientLocation,
        validUntil,
    });

    // TODO: Trigger Notification to nearby users 
    // sendBroadcast('nearby_users', `Urgent: ${units} units of ${bloodGroup} needed at ${req.user.name}`);
    console.log('Notification trigger placeholder for Request:', request._id);

    res.status(201).json(request);
};

// @desc    Get all requests by this hospital
// @route   GET /api/hospital/requests
// @access  Private (Hospital)
const getMyRequests = async (req, res) => {
    // Sort by createdAt desc
    const requests = await BloodRequest.find({ hospital: req.user.id }).sort('-createdAt');
    res.json(requests);
};

// @desc    Update request status (e.g. Close)
// @route   PUT /api/hospital/request/:id/status
// @access  Private (Hospital)
const updateRequestStatus = async (req, res) => {
    const { status } = req.body; // 'Fulfilled', 'Closed'
    const request = await BloodRequest.findById(req.params.id);

    if (!request) {
        return res.status(404).json({ message: 'Request not found' });
    }

    if (request.hospital.toString() !== req.user.id) {
        return res.status(401).json({ message: 'Not authorized' });
    }

    request.status = status;
    await request.save();

    res.json(request);
};

// @desc    Confirm donor arrival and successful donation
// @route   POST /api/hospital/confirm-donation
// @access  Private (Hospital)
const confirmDonation = async (req, res) => {
    const { donorId, requestId } = req.body;

    try {
        const user = await User.findById(donorId);
        if (!user) {
            return res.status(404).json({ message: 'Donor not found' });
        }

        // Logic for request: if requestId provided, mark it as fulfilled or partially fulfilled?
        // keeping it simple: Just recording donation.

        // Create Donation Record
        const donation = await Donation.create({
            donor: donorId,
            request: requestId || null,
            hospital: req.user.id,
            status: 'Completed',
            pointsEarned: 100, // Base points
        });

        // Update User Points & Level
        // Rules: 100 points per donation. +20 if emergency (need to check request type)
        let points = 100;
        if (requestId) {
            const reqData = await BloodRequest.findById(requestId);
            if (reqData && reqData.type === 'Emergency') {
                points += 20;
            }
        }

        // Update donation record with actual points if changed
        donation.pointsEarned = points;
        await donation.save();

        user.points += points;
        user.donations.push(donation._id);
        user.lastDonationDate = Date.now();

        // Level Logic
        // Bronze (0-300), Silver (300-700), Gold (700-1200), Hero (1200+)
        if (user.points >= 1200) user.level = 'Hero';
        else if (user.points >= 700) user.level = 'Gold';
        else if (user.points >= 300) user.level = 'Silver';
        else user.level = 'Bronze';

        await user.save();

        res.json({ message: 'Donation confirmed', pointsEarned: points, newLevel: user.level });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get dashboard stats
// @route   GET /api/hospital/dashboard
// @access  Private (Hospital)
const getDashboardStats = async (req, res) => {
    const totalRequests = await BloodRequest.countDocuments({ hospital: req.user.id });
    const activeRequests = await BloodRequest.countDocuments({ hospital: req.user.id, status: 'Active' });
    const fulfilledRequests = await BloodRequest.countDocuments({ hospital: req.user.id, status: 'Fulfilled' });
    const totalDonations = await Donation.countDocuments({ hospital: req.user.id, status: 'Completed' });

    res.json({
        totalRequests,
        activeRequests,
        fulfilledRequests,
        totalDonations
    });
};

module.exports = {
    getProfile,
    createBloodRequest,
    getMyRequests,
    updateRequestStatus,
    confirmDonation,
    getDashboardStats
};

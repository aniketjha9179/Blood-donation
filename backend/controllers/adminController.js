const Hospital = require('../models/Hospital');
const User = require('../models/User');
const Donation = require('../models/Donation');

// @desc    Get all hospitals
// @route   GET /api/admin/hospitals
// @access  Private (Admin)
const getHospitals = async (req, res) => {
    const { unverified } = req.query;

    let query = {};
    if (unverified === 'true') {
        query.isVerified = false;
    }

    const hospitals = await Hospital.find(query).select('-password');
    res.json(hospitals);
};

// @desc    Verify hospital
// @route   PUT /api/admin/hospital/:id/verify
// @access  Private (Admin)
const verifyHospital = async (req, res) => {
    const hospital = await Hospital.findById(req.params.id);

    if (hospital) {
        hospital.isVerified = true;
        await hospital.save();
        res.json({ message: 'Hospital verified', hospital });
    } else {
        res.status(404).json({ message: 'Hospital not found' });
    }
};

// @desc    Get system stats
// @route   GET /api/admin/stats
// @access  Private (Admin)
const getStats = async (req, res) => {
    const totalHospitals = await Hospital.countDocuments();
    const totalUsers = await User.countDocuments();
    const totalDonations = await Donation.countDocuments({ status: 'Completed' });

    res.json({
        totalHospitals,
        totalUsers,
        totalDonations
    });
};

module.exports = {
    getHospitals,
    verifyHospital,
    getStats
};

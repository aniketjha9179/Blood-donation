const User = require('../models/User');
const Hospital = require('../models/Hospital');
const Admin = require('../models/Admin');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const generateToken = require('../utils/generateToken');

// @desc    Register a new user (Donor)
// @route   POST /api/auth/register/user
// @access  Public
const registerUser = async (req, res) => {
    const { name, mobile, bloodGroup, password, location, gender } = req.body;

    // Simple validation
    if (!name || !mobile || !bloodGroup || !password || !gender) {
        return res.status(400).json({ message: 'Please add all fields' });
    }

    // Check if user exists
    const userExists = await User.findOne({ mobile });
    if (userExists) {
        return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await User.create({
        name,
        mobile,
        bloodGroup,
        password: hashedPassword,
        location,
        gender
    });

    if (user) {
        res.status(201).json({
            _id: user.id,
            name: user.name,
            mobile: user.mobile,
            bloodGroup: user.bloodGroup,
            role: 'user',
            token: generateToken(user.id, 'user'),
        });
    } else {
        res.status(400).json({ message: 'Invalid user data' });
    }
};

// @desc    Login user
// @route   POST /api/auth/login/user
// @access  Public
const loginUser = async (req, res) => {
    const { mobile, password } = req.body;

    const user = await User.findOne({ mobile });

    if (user && (await bcrypt.compare(password, user.password))) {
        res.json({
            _id: user.id,
            name: user.name,
            mobile: user.mobile,
            role: 'user',
            token: generateToken(user.id, 'user'),
        });
    } else {
        res.status(400).json({ message: 'Invalid credentials' });
    }
};

// @desc    Register a new hospital
// @route   POST /api/auth/register/hospital
// @access  Public
const registerHospital = async (req, res) => {
    const { name, address, licenseNo, contact, email, password, location } = req.body;

    if (!name || !address || !licenseNo || !contact || !email || !password) {
        return res.status(400).json({ message: 'Please add all fields' });
    }

    const hospitalExists = await Hospital.findOne({ email });
    if (hospitalExists) {
        return res.status(400).json({ message: 'Hospital already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const hospital = await Hospital.create({
        name,
        address,
        licenseNo,
        contact,
        email,
        password: hashedPassword,
        location,
        isVerified: false // Default to false
    });

    if (hospital) {
        res.status(201).json({
            _id: hospital.id,
            name: hospital.name,
            email: hospital.email,
            role: 'hospital',
            token: generateToken(hospital.id, 'hospital'),
        });
    } else {
        res.status(400).json({ message: 'Invalid hospital data' });
    }
};

// @desc    Login hospital
// @route   POST /api/auth/login/hospital
// @access  Public
const loginHospital = async (req, res) => {
    const { email, password } = req.body;

    const hospital = await Hospital.findOne({ email });

    if (hospital && (await bcrypt.compare(password, hospital.password))) {
        res.json({
            _id: hospital.id,
            name: hospital.name,
            email: hospital.email,
            isVerified: hospital.isVerified,
            role: 'hospital',
            token: generateToken(hospital.id, 'hospital'),
        });
    } else {
        res.status(400).json({ message: 'Invalid credentials' });
    }
};

// @desc    Login admin
// @route   POST /api/auth/login/admin
// @access  Public
const loginAdmin = async (req, res) => {
    const { username, password } = req.body;

    // For simplicity, let's create a seed admin if none exists
    // This is NOT production ready safe, but for this hackathon/project scope it's fine
    // Or just check against DB

    // Check local hardcoded for backup? No, let's use DB.
    // If no admins exist, create one?
    const adminCount = await Admin.countDocuments();
    if (adminCount === 0 && username === 'admin' && password === 'admin123') {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        await Admin.create({ username, password: hashedPassword });
    }

    const admin = await Admin.findOne({ username });

    if (admin && (await bcrypt.compare(password, admin.password))) {
        res.json({
            _id: admin.id,
            username: admin.username,
            role: 'admin',
            token: generateToken(admin.id, 'admin'),
        });
    } else {
        res.status(400).json({ message: 'Invalid credentials' });
    }
};

module.exports = {
    registerUser,
    loginUser,
    registerHospital,
    loginHospital,
    loginAdmin
};

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Hospital = require('../models/Hospital');
const Admin = require('../models/Admin');

const protect = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        try {
            token = req.headers.authorization.split(' ')[1];

            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            req.user = decoded; // { id, role }

            // Optional: Fetch full user object if needed, but for performance, id/role might suffice
            // But let's verify existence to be safe
            if (decoded.role === 'user') {
                const user = await User.findById(decoded.id).select('-password');
                if (!user) throw new Error('User not found');
            } else if (decoded.role === 'hospital') {
                const hospital = await Hospital.findById(decoded.id).select('-password');
                if (!hospital) throw new Error('Hospital not found');
            } else if (decoded.role === 'admin') {
                const admin = await Admin.findById(decoded.id).select('-password');
                if (!admin) throw new Error('Admin not found');
            }

            next();
        } catch (error) {
            console.error(error);
            res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }

    if (!token) {
        res.status(401).json({ message: 'Not authorized, no token' });
    }
};

const hospitalOnly = (req, res, next) => {
    if (req.user && req.user.role === 'hospital') {
        next();
    } else {
        res.status(401).json({ message: 'Not authorized as a hospital' });
    }
};

const adminOnly = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(401).json({ message: 'Not authorized as an admin' });
    }
};

module.exports = { protect, hospitalOnly, adminOnly };

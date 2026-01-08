const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    mobile: {
        type: String,
        required: true,
        unique: true,
    },
    bloodGroup: {
        type: String,
        required: true,
        enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
    },
    gender: {
        type: String,
        enum: ['Male', 'Female', 'Other'],
        required: true,
        default: 'Male' // Defaulting to Male if not specified to avoid errors for existing docs if any
    },
    lastDonationDate: {
        type: Date,
    },
    location: {
        type: String, // Can be improved to coordinates later
    },
    password: {
        type: String,
        required: true,
    },
    points: {
        type: Number,
        default: 0,
    },
    level: {
        type: String,
        enum: ['Bronze', 'Silver', 'Gold', 'Hero'],
        default: 'Bronze',
    },
    donations: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Donation'
    }]
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);

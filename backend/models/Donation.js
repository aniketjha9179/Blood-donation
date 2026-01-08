const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema({
    donor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    request: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'BloodRequest',
    },
    hospital: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Hospital',
        required: true,
    },
    collectionDate: {
        type: Date,
        default: Date.now,
    },
    status: {
        type: String,
        enum: ['Pending', 'Completed', 'Rejected'],
        default: 'Pending',
    },
    pointsEarned: {
        type: Number,
        default: 0,
    }
}, { timestamps: true });

module.exports = mongoose.model('Donation', donationSchema);

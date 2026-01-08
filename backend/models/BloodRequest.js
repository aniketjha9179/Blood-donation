const mongoose = require('mongoose');

const bloodRequestSchema = new mongoose.Schema({
    hospital: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Hospital',
        required: true,
    },
    bloodGroup: {
        type: String,
        required: true,
        enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
    },
    units: {
        type: Number,
        required: true,
    },
    type: {
        type: String,
        enum: ['Normal', 'Emergency'],
        default: 'Normal',
    },
    patientLocation: {
        type: String,
        required: true,
    },
    status: {
        type: String,
        enum: ['Active', 'Fulfilled', 'Expired', 'Closed'],
        default: 'Active',
    },
    validUntil: {
        type: Date,
        required: true,
    }
}, { timestamps: true });

module.exports = mongoose.model('BloodRequest', bloodRequestSchema);

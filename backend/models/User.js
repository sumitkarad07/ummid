const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    firstName: { type: String, required: true },
    lastName: { type: String }, // Made optional
    mobile: { type: String, unique: true, sparse: true }, // Made optional
    email: { type: String, required: true },
    address: { type: String, required: true },
    zipCode: { type: String, required: true },
    otp: { type: String }, // For OTP storage during login
    otpExpires: { type: Date }, // For OTP expiration
    password: { type: String, required: true },
    ummidId: { type: String, unique: true, sparse: true },
    role: { type: String, enum: ['patient', 'doctor', 'insurance_officer'], default: 'patient' },
    profilePhoto: { type: String, default: '' },
    plan: { type: String, default: 'registration' },
    isVerified: { type: Boolean, default: false },
    qualifications: { type: String },
    hospitalName: { type: String },
    companyName: { type: String },
    companyId: { type: String, unique: true, sparse: true }
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
module.exports = User;

const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

const transporter = nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// In-memory store for demo mode
let mockUsers = [];

exports.register = async (req, res) => {
    try {
        const { firstName, lastName, mobile, email, address, zipCode, password, role, qualifications, hospitalName, companyName, companyId } = req.body;
        const userRole = role === 'doctor' ? 'doctor' : (role === 'insurance_officer' ? 'insurance_officer' : 'patient');

        if (global.dbConnected === false) {
            const existingEmail = mockUsers.find(u => u.email === email);
            if (existingEmail && !(userRole === 'insurance_officer' && existingEmail.role === 'insurance_officer')) {
                return res.status(400).json({ message: 'Email already exists in system' });
            }
            if (mobile && mockUsers.find(u => u.mobile === mobile)) {
                return res.status(400).json({ message: 'Mobile number already exists' });
            }
            if (companyId && mockUsers.find(u => u.companyId === companyId)) {
                return res.status(400).json({ message: 'User ID already exists' });
            }

            const ummidId = userRole === 'patient' ? Math.floor(1000000000 + Math.random() * 9000000000).toString() : undefined;
            const newUser = {
                _id: Date.now().toString(),
                ummidId,
                role: userRole,
                firstName, lastName, mobile: mobile || undefined, email, address, zipCode, password, qualifications, hospitalName, companyName, companyId: companyId || undefined
            };
            mockUsers.push(newUser);
            return res.status(201).json({ message: 'User registered successfully (Demo Mode)' });
        }

        // Safely drop the old email index so duplicate emails can be stored in the DB without crashing
        try { await User.collection.dropIndex("email_1"); } catch (e) { /* Ignore if it doesn't exist */ }

        let existingEmail = await User.findOne({ email });
        if (existingEmail && !(userRole === 'insurance_officer' && existingEmail.role === 'insurance_officer')) {
            return res.status(400).json({ message: 'Email already exists in system' });
        }

        if (mobile) {
            let existingMobile = await User.findOne({ mobile });
            if (existingMobile) return res.status(400).json({ message: 'Mobile number already exists' });
        }

        if (userRole === 'insurance_officer' && companyId) {
            let existingCompanyId = await User.findOne({ companyId });
            if (existingCompanyId) return res.status(400).json({ message: 'User ID already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const ummidId = userRole === 'patient' ? Math.floor(1000000000 + Math.random() * 9000000000).toString() : undefined;
        user = new User({
            firstName,
            lastName,
            mobile: mobile || undefined,
            email,
            address,
            zipCode,
            password: hashedPassword,
            ummidId,
            role: userRole,
            qualifications,
            hospitalName,
            companyName,
            companyId: companyId || undefined
        });
        await user.save();

        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, identifier, password } = req.body;
        const searchIdentifier = identifier || email;

        let user;
        if (global.dbConnected === false) {
            user = mockUsers.find(u => u.email === searchIdentifier || u.companyId === searchIdentifier);
            if (!user || user.password !== password) {
                return res.status(400).json({ message: 'Invalid credentials' });
            }
            if (user.role === 'patient' && !user.ummidId) {
                user.ummidId = Math.floor(1000000000 + Math.random() * 9000000000).toString();
            }
        } else {
            user = await User.findOne({ $or: [{ email: searchIdentifier }, { companyId: searchIdentifier }] });
            if (!user) return res.status(400).json({ message: 'Invalid credentials' });

            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

            if (user.role === 'patient' && !user.ummidId) {
                user.ummidId = Math.floor(1000000000 + Math.random() * 9000000000).toString();
                await user.save();
            }
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });

        res.json({
            token,
            user: {
                id: user._id,
                ummidId: user.ummidId,
                role: user.role || 'patient',
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                profilePhoto: user.profilePhoto,
                plan: user.plan,
                isVerified: user.isVerified
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.doctorAccessPatient = async (req, res) => {
    try {
        const { ummidId, password } = req.body;

        let patient;
        if (global.dbConnected === false) {
            patient = mockUsers.find(u => u.ummidId === ummidId && u.role === 'patient');
            if (!patient || patient.password !== password) {
                return res.status(400).json({ message: 'Invalid patient UMMID or password' });
            }
            if (!patient.plan || patient.plan === 'registration') {
                return res.status(403).json({ message: 'Patient profile access denied. Patient must upgrade their profile.' });
            }
        } else {
            patient = await User.findOne({ ummidId });
            if (!patient || patient.role !== 'patient') {
                return res.status(400).json({ message: 'Invalid patient UMMID or password' });
            }
            const isMatch = await bcrypt.compare(password, patient.password);
            if (!isMatch) return res.status(400).json({ message: 'Invalid patient UMMID or password' });

            if (!patient.plan || patient.plan === 'registration') {
                return res.status(403).json({ message: 'Patient profile access denied. Patient must upgrade their profile.' });
            }
        }

        const token = jwt.sign({ id: patient._id }, process.env.JWT_SECRET, { expiresIn: '1d' });

        res.json({
            token,
            patient: {
                id: patient._id,
                ummidId: patient.ummidId,
                firstName: patient.firstName,
                lastName: patient.lastName,
                email: patient.email,
                profilePhoto: patient.profilePhoto,
                plan: patient.plan,
                isVerified: patient.isVerified
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const Visit = require('../models/Visit');
const Prescription = require('../models/Prescription');
const Bill = require('../models/Bill');
const Report = require('../models/Report');
const User = require('../models/User');
const cloudinary = require('cloudinary').v2;

// In-memory data for demo mode
let mockVisits = [];
let mockPrescriptions = [];
let mockBills = [];
let mockReports = [];

exports.getVisits = async (req, res) => {
    try {
        if (!global.dbConnected) {
            return res.json(mockVisits.filter(v => v.userId === req.user.id));
        }
        const visits = await Visit.find({ userId: req.user.id });
        res.json(visits);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

exports.addVisit = async (req, res) => {
    try {
        if (!global.dbConnected) {
            const newVisit = { _id: Date.now().toString(), ...req.body, userId: req.user.id };
            mockVisits.push(newVisit);
            return res.status(201).json(newVisit);
        }
        const visit = new Visit({ ...req.body, userId: req.user.id });
        await visit.save();
        res.status(201).json(visit);
    } catch (e) {
        res.status(400).json({ error: e.message });
    }
};

exports.getPrescriptions = async (req, res) => {
    try {
        if (!global.dbConnected) {
            return res.json(mockPrescriptions.filter(p => p.userId === req.user.id));
        }
        const prescriptions = await Prescription.find({ userId: req.user.id });
        res.json(prescriptions);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

exports.addPrescription = async (req, res) => {
    try {
        if (!global.dbConnected) {
            const newPrescription = { _id: Date.now().toString(), ...req.body, userId: req.user.id };
            mockPrescriptions.push(newPrescription);
            return res.status(201).json(newPrescription);
        }
        const prescription = new Prescription({ ...req.body, userId: req.user.id });
        await prescription.save();
        res.status(201).json(prescription);
    } catch (e) {
        res.status(400).json({ error: e.message });
    }
};

exports.getBills = async (req, res) => {
    try {
        if (!global.dbConnected) {
            return res.json(mockBills.filter(b => b.userId === req.user.id));
        }
        const bills = await Bill.find({ userId: req.user.id });
        res.json(bills);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

exports.addBill = async (req, res) => {
    try {
        const filePath = req.file ? req.file.path : null;
        if (!global.dbConnected) {
            const newBill = { _id: Date.now().toString(), ...req.body, userId: req.user.id, filePath };
            mockBills.push(newBill);
            return res.status(201).json(newBill);
        }
        const bill = new Bill({ ...req.body, userId: req.user.id, filePath });
        await bill.save();
        res.status(201).json(bill);
    } catch (e) {
        res.status(400).json({ error: e.message });
    }
};

exports.getReports = async (req, res) => {
    try {
        if (!global.dbConnected) {
            return res.json(mockReports.filter(r => r.userId === req.user.id));
        }
        const reports = await Report.find({ userId: req.user.id });
        res.json(reports);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

exports.addReport = async (req, res) => {
    try {
        const filePath = req.file ? req.file.path : null;
        // Ensure reportType is present if it's required by schema, might need to parse body if it is multipart
        if (!global.dbConnected) {
            const newReport = { _id: Date.now().toString(), ...req.body, userId: req.user.id, filePath };
            mockReports.push(newReport);
            return res.status(201).json(newReport);
        }
        const report = new Report({ ...req.body, userId: req.user.id, filePath });
        await report.save();
        res.status(201).json(report);
    } catch (e) {
        res.status(400).json({ error: e.message });
    }
};

exports.getProfile = async (req, res) => {
    try {
        if (!global.dbConnected) {
            return res.json({ error: 'Demo mode profile not fully supported via memory' });
        }
        const user = await User.findById(req.user.id).select('-password');
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.json(user);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const { address, mobile } = req.body;
        let profilePhoto = req.file ? req.file.path : undefined;

        if (profilePhoto && !profilePhoto.startsWith('http')) {
            profilePhoto = `http://localhost:5000/${profilePhoto.replace(/\\/g, '/')}`;
        }

        if (!global.dbConnected) {
            return res.status(400).json({ error: 'Demo mode update profile not supported' });
        }

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        if (address) user.address = address;
        if (mobile) user.mobile = mobile;
        if (profilePhoto) {
            // Delete old Cloudinary image if it exists
            if (user.profilePhoto && user.profilePhoto.includes('cloudinary.com')) {
                try {
                    const parts = user.profilePhoto.split('/');
                    const uploadIndex = parts.indexOf('upload');
                    if (uploadIndex !== -1) {
                        const folderAndFile = parts.slice(uploadIndex + 2).join('/');
                        const public_id = folderAndFile.split('.')[0];
                        await cloudinary.uploader.destroy(public_id);
                        console.log('Successfully deleted old Cloudinary image:', public_id);
                    }
                } catch (err) {
                    console.error('Error deleting old profile photo from Cloudinary:', err);
                }
            }
            user.profilePhoto = profilePhoto;
        }

        await user.save();
        res.json({
            message: 'Profile updated successfully', user: {
                id: user._id,
                ummidId: user.ummidId,
                role: user.role,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                mobile: user.mobile,
                address: user.address,
                profilePhoto: user.profilePhoto,
                plan: user.plan,
                isVerified: user.isVerified
            }
        });
    } catch (e) {
        res.status(400).json({ error: e.message });
    }
};

exports.upgradePlan = async (req, res) => {
    try {
        const { planId, transactionId, billingName, billingEmail, billingAddress, billingPhone } = req.body;
        let screenshot = req.file ? req.file.path : undefined;

        if (screenshot && !screenshot.startsWith('http')) {
            screenshot = `http://localhost:5000/${screenshot.replace(/\\/g, '/')}`;
        }

        if (!global.dbConnected) {
            return res.status(400).json({ error: 'Demo mode upgrade not supported' });
        }

        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ error: 'User not found' });

        user.plan = planId;
        user.isVerified = (planId === 'platinum');

        await user.save();

        res.json({
            message: 'Plan upgraded successfully',
            user: {
                id: user._id,
                ummidId: user.ummidId,
                role: user.role,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                mobile: user.mobile,
                address: user.address,
                profilePhoto: user.profilePhoto,
                plan: user.plan,
                isVerified: user.isVerified
            }
        });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String },
    category: { type: String, default: 'Health' },
    status: { type: String, enum: ['Active', 'Completed', 'On Hold'], default: 'Active' },
    startDate: { type: Date, default: Date.now },
    endDate: { type: Date },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Project', projectSchema);

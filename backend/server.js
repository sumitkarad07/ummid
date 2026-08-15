const express = require('express');
const path = require('path');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '.env') });

const connectDB = require('./config/db');

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// DB connection middleware for serverless
app.use(async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        console.error('Database connection error:', error.message);
        next();
    }
});

// Debug middleware for uploads
app.use('/uploads', (req, res, next) => {
    console.log(`Request for upload: ${req.url}`);
    next();
});

const uploadsPath = path.join(__dirname, 'uploads');
try {
    if (!require('fs').existsSync(uploadsPath)) {
        require('fs').mkdirSync(uploadsPath, { recursive: true });
    }
} catch (e) {
    console.log('Read-only filesystem detected for uploads folder.');
}

app.use('/uploads', express.static(uploadsPath));

// Routes
const authRoutes = require('./routes/authRoutes');
const patientRoutes = require('./routes/patientRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/patient', patientRoutes);

app.get('/api/health', (req, res) => {
    res.json({ status: 'API is running successfully' });
});

app.get('/', (req, res) => {
    res.send('API is running...');
});

// Start HTTP listener only when run directly (local development)
if (require.main === module) {
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

module.exports = app;

const path = require('path');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

dotenv.config({ path: path.resolve(__dirname, '.env') });

const User = require('./models/User');
const Report = require('./models/Report');
const Project = require('./models/Project');
const Visit = require('./models/Visit');
const Bill = require('./models/Bill');
const Prescription = require('./models/Prescription');
const Contact = require('./models/Contact');

const seedData = async () => {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/ummid';
    console.log(`Connecting to database at: ${mongoUri}`);

    try {
        await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 15000 });
        console.log('MongoDB Connected successfully for seeding.');

        // Clean existing collections
        console.log('Clearing existing collection data...');
        await Promise.all([
            User.deleteMany({}),
            Report.deleteMany({}),
            Project.deleteMany({}),
            Visit.deleteMany({}),
            Bill.deleteMany({}),
            Prescription.deleteMany({}),
            Contact.deleteMany({})
        ]);

        const salt = await bcrypt.genSalt(10);
        const defaultPassword = await bcrypt.hash('Password@123', salt);

        // 1. Create 20 Users
        console.log('Inserting 20 Users...');
        const userSeeds = [
            { firstName: 'Aarav', lastName: 'Sharma', email: 'aarav.sharma@example.com', mobile: '9876543210', address: '12 Green Park, Delhi', zipCode: '110016', role: 'patient', ummidId: 'UMM-1001' },
            { firstName: 'Diya', lastName: 'Patel', email: 'diya.patel@example.com', mobile: '9876543211', address: '45 MG Road, Mumbai', zipCode: '400001', role: 'patient', ummidId: 'UMM-1002' },
            { firstName: 'Rohan', lastName: 'Mehta', email: 'rohan.mehta@example.com', mobile: '9876543212', address: '88 Brigade Road, Bengaluru', zipCode: '560001', role: 'patient', ummidId: 'UMM-1003' },
            { firstName: 'Ananya', lastName: 'Deshmukh', email: 'ananya.d@example.com', mobile: '9876543213', address: '102 FC Road, Pune', zipCode: '411004', role: 'patient', ummidId: 'UMM-1004' },
            { firstName: 'Vihaan', lastName: 'Verma', email: 'vihaan.verma@example.com', mobile: '9876543214', address: '34 Park Street, Kolkata', zipCode: '700016', role: 'patient', ummidId: 'UMM-1005' },
            { firstName: 'Isha', lastName: 'Rao', email: 'isha.rao@example.com', mobile: '9876543215', address: '77 Jubilee Hills, Hyderabad', zipCode: '500033', role: 'patient', ummidId: 'UMM-1006' },
            { firstName: 'Kabir', lastName: 'Nair', email: 'kabir.nair@example.com', mobile: '9876543216', address: '15 Panampilly Nagar, Kochi', zipCode: '682036', role: 'patient', ummidId: 'UMM-1007' },
            { firstName: 'Sanya', lastName: 'Singh', email: 'sanya.singh@example.com', mobile: '9876543217', address: '9 Sector 17, Chandigarh', zipCode: '160017', role: 'patient', ummidId: 'UMM-1008' },
            { firstName: 'Aditya', lastName: 'Joshi', email: 'aditya.joshi@example.com', mobile: '9876543218', address: '54 Malviya Nagar, Jaipur', zipCode: '302017', role: 'patient', ummidId: 'UMM-1009' },
            { firstName: 'Kavya', lastName: 'Gupta', email: 'kavya.gupta@example.com', mobile: '9876543219', address: '22 Civil Lines, Lucknow', zipCode: '226001', role: 'patient', ummidId: 'UMM-1010' },
            { firstName: 'Arjun', lastName: 'Kumar', email: 'arjun.kumar@example.com', mobile: '9876543220', address: '61 Anna Nagar, Chennai', zipCode: '600040', role: 'patient', ummidId: 'UMM-1011' },
            { firstName: 'Meera', lastName: 'Reddy', email: 'meera.reddy@example.com', mobile: '9876543221', address: '40 Banjara Hills, Hyderabad', zipCode: '500034', role: 'patient', ummidId: 'UMM-1012' },
            { firstName: 'Dev', lastName: 'Chopra', email: 'dev.chopra@example.com', mobile: '9876543222', address: '18 Vasant Kunj, New Delhi', zipCode: '110070', role: 'patient', ummidId: 'UMM-1013' },
            { firstName: 'Pooja', lastName: 'Bhat', email: 'pooja.bhat@example.com', mobile: '9876543223', address: '93 Indiranagar, Bengaluru', zipCode: '560038', role: 'patient', ummidId: 'UMM-1014' },
            { firstName: 'Siddharth', lastName: 'Saxena', email: 'siddharth.s@example.com', mobile: '9876543224', address: '27 Aliganj, Lucknow', zipCode: '226024', role: 'patient', ummidId: 'UMM-1015' },
            { firstName: 'Neha', lastName: 'Kulkarni', email: 'neha.k@example.com', mobile: '9876543225', address: '5 Kothrud, Pune', zipCode: '411038', role: 'patient', ummidId: 'UMM-1016' },
            { firstName: 'Dr. Rajesh', lastName: 'Mehta', email: 'dr.rajesh@example.com', mobile: '9876543226', address: 'City Hospital Campus, Mumbai', zipCode: '400012', role: 'doctor', hospitalName: 'City General Hospital', qualifications: 'MD, Cardiology', ummidId: 'UMM-DOC-01' },
            { firstName: 'Dr. Sunita', lastName: 'Rao', email: 'dr.sunita@example.com', mobile: '9876543227', address: 'Apollo Medical Hub, Hyderabad', zipCode: '500033', role: 'doctor', hospitalName: 'Apollo Care', qualifications: 'MS, General Surgery', ummidId: 'UMM-DOC-02' },
            { firstName: 'Vikram', lastName: 'Malhotra', email: 'vikram.m@insurance.com', mobile: '9876543228', address: 'Star Health Plaza, Mumbai', zipCode: '400051', role: 'insurance_officer', companyName: 'Star Health Insurance', companyId: 'INS-8801', ummidId: 'UMM-INS-01' },
            { firstName: 'Priya', lastName: 'Kapoor', email: 'priya.k@insurance.com', mobile: '9876543229', address: 'HDFC ERGO Towers, Gurgaon', zipCode: '122002', role: 'insurance_officer', companyName: 'HDFC ERGO Health', companyId: 'INS-8802', ummidId: 'UMM-INS-02' }
        ];

        const users = await User.insertMany(
            userSeeds.map(u => ({ ...u, password: defaultPassword, isVerified: true, plan: 'registration' }))
        );
        console.log(`Successfully created ${users.length} Users.`);

        const patientIds = users.filter(u => u.role === 'patient').map(u => u._id);

        // 2. Create 17 Reports
        console.log('Inserting 17 Reports...');
        const reportTypes = [
            'Complete Blood Count (CBC)', 'Chest X-Ray', 'Brain MRI Scan', 'ECG Report',
            'Liver Function Test (LFT)', 'Kidney Function Test (KFT)', 'Lipid Profile',
            'Thyroid Stimulating Hormone (TSH)', 'Routine Urine Analysis', 'HbA1c Glycated Hemoglobin',
            'Abdominal Ultrasound', 'Serum Vitamin D3', 'High-Resolution CT Chest',
            'Stool Culture & Sensitivity', 'Fasting Blood Glucose', '2D Echocardiogram', 'Dengue Serology Test'
        ];

        const reportSeeds = reportTypes.map((type, idx) => ({
            userId: patientIds[idx % patientIds.length],
            date: new Date(Date.now() - (idx + 1) * 86400000 * 3),
            reportType: type,
            filePath: `/uploads/sample_report_${idx + 1}.pdf`
        }));

        const reports = await Report.insertMany(reportSeeds);
        console.log(`Successfully created ${reports.length} Reports.`);

        // 3. Create 5 Projects
        console.log('Inserting 5 Projects...');
        const projectSeeds = [
            { title: 'Diabetes Prevention & Wellness 2026', description: 'Community health project tracking HbA1c levels and lifestyle changes.', category: 'Chronic Care', status: 'Active', startDate: new Date('2026-01-10'), userId: users[0]._id },
            { title: 'Digital Health Wallet Pilot', description: 'Implementation of UMMID digital health records across urban clinics.', category: 'Digital Health', status: 'Active', startDate: new Date('2026-02-01'), userId: users[1]._id },
            { title: 'Cardiac Health Screening Campaign', description: 'Preventative cardiology screenings and ECG monitoring program.', category: 'Cardiology', status: 'Active', startDate: new Date('2026-03-15'), userId: users[2]._id },
            { title: 'Maternal & Child Health Support', description: 'Track maternal checkups, vaccinations, and nutrition.', category: 'Maternal Health', status: 'Completed', startDate: new Date('2025-06-01'), endDate: new Date('2025-12-31'), userId: users[3]._id },
            { title: 'Telemedicine Rural Outreach', description: 'Connecting remote patients with specialists via UMMID video portal.', category: 'Telehealth', status: 'On Hold', startDate: new Date('2025-09-01'), userId: users[4]._id }
        ];

        const projects = await Project.insertMany(projectSeeds);
        console.log(`Successfully created ${projects.length} Projects.`);

        // 4. Create 5 Visits
        console.log('Inserting 5 Visits...');
        const visitSeeds = [
            { userId: patientIds[0], visitDate: new Date('2026-07-15'), doctorName: 'Dr. Rajesh Mehta', hospitalName: 'City General Hospital', diagnosis: 'Essential Hypertension - Medication Adjusted' },
            { userId: patientIds[1], visitDate: new Date('2026-07-20'), doctorName: 'Dr. Sunita Rao', hospitalName: 'Apollo Care', diagnosis: 'Acute Gastritis - Oral Antacids Prescribed' },
            { userId: patientIds[2], visitDate: new Date('2026-08-01'), doctorName: 'Dr. A. Sharma', hospitalName: 'Fortis Clinic', diagnosis: 'Routine Annual Wellness Exam - All Normal' },
            { userId: patientIds[3], visitDate: new Date('2026-08-05'), doctorName: 'Dr. Priya Patel', hospitalName: 'Max Superspecialty', diagnosis: 'Type 2 Diabetes Followup - Stable Control' },
            { userId: patientIds[4], visitDate: new Date('2026-08-10'), doctorName: 'Dr. Vikram Malhotra', hospitalName: 'Lilavati Hospital', diagnosis: 'Seasonal Viral Upper Respiratory Infection' }
        ];

        const visits = await Visit.insertMany(visitSeeds);
        console.log(`Successfully created ${visits.length} Visits.`);

        // 5. Create 4 Bills
        console.log('Inserting 4 Bills...');
        const billSeeds = [
            { userId: patientIds[0], date: new Date('2026-07-15'), hospitalName: 'City General Hospital', amount: 3500, paymentStatus: 'Paid', filePath: '/uploads/sample_bill_1.pdf' },
            { userId: patientIds[1], date: new Date('2026-07-20'), hospitalName: 'Apollo Care', amount: 1800, paymentStatus: 'Paid', filePath: '/uploads/sample_bill_2.pdf' },
            { userId: patientIds[2], date: new Date('2026-08-01'), hospitalName: 'Fortis Clinic', amount: 6200, paymentStatus: 'Pending', filePath: '/uploads/sample_bill_3.pdf' },
            { userId: patientIds[3], date: new Date('2026-08-05'), hospitalName: 'Max Superspecialty', amount: 2450, paymentStatus: 'Paid', filePath: '/uploads/sample_bill_4.pdf' }
        ];

        const bills = await Bill.insertMany(billSeeds);
        console.log(`Successfully created ${bills.length} Bills.`);

        // 6. Create 4 Prescriptions
        console.log('Inserting 4 Prescriptions...');
        const prescriptionSeeds = [
            {
                userId: patientIds[0],
                date: new Date('2026-07-15'),
                doctorName: 'Dr. Rajesh Mehta',
                medicines: [
                    { name: 'Amlodipine', dosage: '5mg', duration: '30 days' },
                    { name: 'Telmisartan', dosage: '40mg', duration: '30 days' }
                ],
                notes: 'Take once daily after breakfast. Monitor blood pressure weekly.'
            },
            {
                userId: patientIds[1],
                date: new Date('2026-07-20'),
                doctorName: 'Dr. Sunita Rao',
                medicines: [
                    { name: 'Pantoprazole', dosage: '40mg', duration: '14 days' },
                    { name: 'Syrup Gelusil', dosage: '10ml', duration: '7 days' }
                ],
                notes: 'Take Pantoprazole empty stomach 30 mins before breakfast.'
            },
            {
                userId: patientIds[3],
                date: new Date('2026-08-05'),
                doctorName: 'Dr. Priya Patel',
                medicines: [
                    { name: 'Metformin SR', dosage: '500mg', duration: '60 days' }
                ],
                notes: 'Maintain low carbohydrate diet and 30 minutes daily walk.'
            },
            {
                userId: patientIds[4],
                date: new Date('2026-08-10'),
                doctorName: 'Dr. Vikram Malhotra',
                medicines: [
                    { name: 'Paracetamol', dosage: '650mg', duration: '5 days' },
                    { name: 'Cetirizine', dosage: '10mg', duration: '5 days' }
                ],
                notes: 'Rest adequately and drink warm water.'
            }
        ];

        const prescriptions = await Prescription.insertMany(prescriptionSeeds);
        console.log(`Successfully created ${prescriptions.length} Prescriptions.`);

        // 7. Ensure empty Contacts collection exists
        console.log('Ensuring Contacts collection (0 documents)...');
        await Contact.createIndexes();
        const contactCount = await Contact.countDocuments();
        console.log(`Contacts count: ${contactCount}`);

        console.log('\n--- SEED SUMMARY ---');
        console.log(`bills: ${await Bill.countDocuments()} documents`);
        console.log(`contacts: ${await Contact.countDocuments()} documents`);
        console.log(`prescriptions: ${await Prescription.countDocuments()} documents`);
        console.log(`projects: ${await Project.countDocuments()} documents`);
        console.log(`reports: ${await Report.countDocuments()} documents`);
        console.log(`users: ${await User.countDocuments()} documents`);
        console.log(`visits: ${await Visit.countDocuments()} documents`);
        console.log('--------------------\n');
        console.log('Seeding completed successfully!');
        process.exit(0);

    } catch (error) {
        console.error('Error during database seeding:', error);
        process.exit(1);
    }
};

seedData();

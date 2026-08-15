import Header from '../components/Header';
import { Link, useNavigate } from 'react-router-dom';
import {
    Activity, FileText, Pill, CreditCard, ClipboardList
} from 'lucide-react';

const Dashboard = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user'));

    const handleBackToDoctorDashboard = () => {
        const docToken = localStorage.getItem('doctorToken');
        const docUser = localStorage.getItem('doctorUser');
        if (docToken && docUser) {
            localStorage.setItem('token', docToken);
            localStorage.setItem('user', docUser);
            localStorage.removeItem('doctorToken');
            localStorage.removeItem('doctorUser');
            navigate('/doctor-dashboard');
        } else {
            // Fallback if data was cleared somehow
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            navigate('/login');
        }
    };

    return (
        <div>
            <Header />
            <div className="container fade-in">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h2>Patient Dashboard</h2>
                    <div style={{ background: '#f3f4f6', padding: '10px 20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', textAlign: 'center' }}>
                        <span style={{ display: 'block', fontSize: '0.85rem', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>UMMID-Id</span>
                        <strong style={{ fontSize: '1.2rem', color: '#2563eb', letterSpacing: '1px' }}>{user?.ummidId || 'N/A'}</strong>
                    </div>
                </div>
                <div className="dashboard-grid">
                    {!user?.isInsuranceOfficerViewing && (
                        <Link to="/visits" className="card nav-card">
                            <Activity size={48} color="var(--primary-color)" />
                            <h3>Visiting History</h3>
                            <p style={{ marginTop: '10px', color: '#6b7280' }}>
                                View your past doctor visits and diagnoses.
                            </p>
                        </Link>
                    )}

                    {!user?.isInsuranceOfficerViewing && (
                        <Link to="/prescriptions" className="card nav-card">
                            <Pill size={48} color="#f59e0b" />
                            <h3>Prescriptions</h3>
                            <p style={{ marginTop: '10px', color: '#6b7280' }}>
                                Access your medical prescriptions and dosages.
                            </p>
                        </Link>
                    )}

                    {!user?.isDoctorViewing && (
                        <Link to="/bills" className="card nav-card">
                            <CreditCard size={48} color="#dc2626" />
                            <h3>Billing</h3>
                            <p style={{ marginTop: '10px', color: '#6b7280' }}>
                                Check your payment history and download bills.
                            </p>
                        </Link>
                    )}

                    <Link to="/reports" className="card nav-card">
                        <FileText size={48} color="#2563eb" />
                        <h3>Medical Reports</h3>
                        <p style={{ marginTop: '10px', color: '#6b7280' }}>
                            Upload and view your diagnostic reports safely.
                        </p>
                    </Link>
                </div>

                {(user?.isDoctorViewing || user?.isInsuranceOfficerViewing) && (
                    <div style={{ marginTop: '40px', textAlign: 'center' }}>
                        <button
                            onClick={handleBackToDoctorDashboard}
                            style={{
                                padding: '12px 24px',
                                backgroundColor: '#4f46e5',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                fontSize: '1rem',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                                boxShadow: '0 4px 6px rgba(79, 70, 229, 0.3)',
                                transition: 'all 0.2s'
                            }}
                        >
                            &larr; Back to {user?.isInsuranceOfficerViewing ? 'Insurance Officer' : 'Doctor'} Dashboard
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;

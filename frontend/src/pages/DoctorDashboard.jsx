import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';

const DoctorDashboard = () => {
    const [searchData, setSearchData] = useState({ ummidId: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setSearchData({ ...searchData, [e.target.name]: e.target.value });
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = await axios.post('/api/auth/doctor-access', searchData);

            // Save doctor/officer session to allow returning
            const currentUserStr = localStorage.getItem('doctorUser') || localStorage.getItem('user');
            const currentUser = currentUserStr ? JSON.parse(currentUserStr) : null;

            if (!localStorage.getItem('doctorToken')) {
                localStorage.setItem('doctorToken', localStorage.getItem('token'));
                localStorage.setItem('doctorUser', localStorage.getItem('user'));
            }

            const isInsuranceOfficer = currentUser?.role === 'insurance_officer';

            // Replace token and user to simulate logging in as that patient
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify({
                ...res.data.patient,
                isDoctorViewing: !isInsuranceOfficer,
                isInsuranceOfficerViewing: isInsuranceOfficer
            }));
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Access Denied');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <Header />
            <div className="container" style={{ maxWidth: '500px', marginTop: '50px' }}>
                <div className="card">
                    <h2 style={{ textAlign: 'center', marginBottom: '20px', color: 'var(--primary-color)' }}>
                        {JSON.parse(localStorage.getItem('user'))?.role === 'insurance_officer' ? 'Insurance Officer Dashboard' : 'Doctor Dashboard'}
                    </h2>
                    <p style={{ textAlign: 'center', marginBottom: '20px', color: '#6b7280' }}>
                        Enter patient's UMMID-Id and password to access their medical records.
                    </p>

                    {error && <div style={{ color: 'red', marginBottom: '10px' }}>{error}</div>}

                    <form onSubmit={handleSearch}>
                        <div className="form-group">
                            <label>Patient UMMID-Id</label>
                            <input
                                type="text"
                                name="ummidId"
                                className="form-control"
                                value={searchData.ummidId}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Patient Password</label>
                            <input
                                type="password"
                                name="password"
                                className="form-control"
                                value={searchData.password}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={{ width: '100%', marginTop: '10px' }}
                            disabled={loading}
                        >
                            {loading ? 'Accessing Data...' : 'Access Patient Data'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default DoctorDashboard;

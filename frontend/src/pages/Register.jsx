import { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
    const [formData, setFormData] = useState({
        firstName: '', lastName: '', mobile: '', email: '', address: '', zipCode: '', password: '', confirmPassword: '', role: 'patient',
        qualifications: '', hospitalName: '', companyName: '', companyId: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match");
            setLoading(false);
            return;
        }

        const submitData = { ...formData };
        if (submitData.role === 'insurance_officer') {
            submitData.mobile = '';
            submitData.lastName = '';
            submitData.qualifications = '';
            submitData.hospitalName = '';
        } else if (submitData.role === 'patient') {
            submitData.qualifications = '';
            submitData.hospitalName = '';
            submitData.companyName = '';
            submitData.companyId = '';
        } else if (submitData.role === 'doctor') {
            submitData.companyName = '';
            submitData.companyId = '';
        }

        try {
            await axios.post('/api/auth/register', submitData);
            alert('Registration Successful! Please Login.');
            navigate('/login');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration Failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ maxWidth: '600px', marginTop: '50px' }}>
            <div className="card">
                <h2 style={{ textAlign: 'center', marginBottom: '20px', color: 'var(--primary-color)' }}>
                    UMMID Registration
                </h2>
                {error && <div style={{ color: 'red', marginBottom: '10px' }}>{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Register As</label>
                        <select name="role" className="form-control" onChange={handleChange} value={formData.role} required style={{ height: '40px' }}>
                            <option value="patient">Patient</option>
                            <option value="doctor">Doctor</option>
                            <option value="insurance_officer">Insurance Officer</option>
                        </select>
                    </div>

                    {formData.role !== 'insurance_officer' && (
                        <div className="grid-2-col">
                            <div className="form-group">
                                <label>First Name</label>
                                <input name="firstName" className="form-control" value={formData.firstName} onChange={handleChange} required />
                            </div>
                            <div className="form-group">
                                <label>Last Name</label>
                                <input name="lastName" className="form-control" value={formData.lastName} onChange={handleChange} required />
                            </div>
                        </div>
                    )}

                    {formData.role === 'insurance_officer' && (
                        <>
                            <div className="grid-2-col">
                                <div className="form-group">
                                    <label>Name</label>
                                    <input name="firstName" className="form-control" value={formData.firstName} onChange={handleChange} required />
                                </div>
                                <div className="form-group">
                                    <label>Company Name</label>
                                    <input name="companyName" className="form-control" value={formData.companyName} onChange={handleChange} required />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>User ID</label>
                                <input name="companyId" className="form-control" value={formData.companyId} onChange={handleChange} required />
                            </div>
                        </>
                    )}

                    {formData.role === 'doctor' && (
                        <div className="grid-2-col">
                            <div className="form-group">
                                <label>Qualifications</label>
                                <input name="qualifications" className="form-control" value={formData.qualifications} onChange={handleChange} required />
                            </div>
                            <div className="form-group">
                                <label>Hospital Name</label>
                                <input name="hospitalName" className="form-control" value={formData.hospitalName} onChange={handleChange} required />
                            </div>
                        </div>
                    )}

                    <div className="grid-2-col">
                        {formData.role !== 'insurance_officer' && (
                            <div className="form-group">
                                <label>Mobile (10 digits)</label>
                                <input name="mobile" className="form-control" value={formData.mobile} onChange={handleChange} required pattern="\d{10}" title="10 digit mobile number" />
                            </div>
                        )}
                        <div className="form-group">
                            <label>{formData.role === 'insurance_officer' ? 'Company Business Email' : 'Email ID'}</label>
                            <input type="email" name="email" className="form-control" value={formData.email} onChange={handleChange} required />
                        </div>
                    </div>

                    <div className="grid-2-col">
                        <div className="form-group">
                            <label>Password</label>
                            <input type="password" name="password" className="form-control" value={formData.password} onChange={handleChange} required minLength="6" />
                        </div>
                        <div className="form-group">
                            <label>Confirm Password</label>
                            <input type="password" name="confirmPassword" className="form-control" value={formData.confirmPassword} onChange={handleChange} required minLength="6" />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>{formData.role === 'insurance_officer' ? 'Company Address' : 'Address'}</label>
                        <textarea name="address" className="form-control" rows="3" value={formData.address} onChange={handleChange} required></textarea>
                    </div>

                    <div className="grid-2-col">
                        <div className="form-group">
                            <label>Zip Code</label>
                            <input name="zipCode" className="form-control" value={formData.zipCode} onChange={handleChange} required />
                        </div>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }} disabled={loading}>
                        {loading ? 'Registering...' : 'Register'}
                    </button>
                    <p style={{ marginTop: '15px', textAlign: 'center' }}>
                        Already have an account? <Link to="/login" style={{ color: 'var(--primary-color)' }}>Login</Link>
                    </p>
                </form>
            </div>
        </div>
    );
};

export default Register;

import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';

const Bills = () => {
    const navigate = useNavigate();
    const [bills, setBills] = useState([]);
    const [newBill, setNewBill] = useState({
        hospitalName: '', date: new Date().toISOString().split('T')[0], amount: '', paymentStatus: 'Paid'
    });
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));

    if (user?.isDoctorViewing) {
        return (
            <div>
                <Header />
                <div className="container fade-in" style={{ textAlign: 'center', marginTop: '50px', padding: '40px', background: 'white', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
                    <h2 style={{ color: '#ef4444', marginBottom: '10px' }}>Access Denied</h2>
                    <p style={{ fontSize: '1.1rem', color: '#6b7280' }}>
                        Doctors are not permitted to view patient billing information.
                    </p>
                </div>
            </div>
        );
    }

    const fetchBills = async () => {
        try {
            const res = await axios.get('/api/patient/bills', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setBills(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBills();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('hospitalName', newBill.hospitalName);
        formData.append('date', newBill.date);
        formData.append('amount', newBill.amount);
        formData.append('paymentStatus', newBill.paymentStatus);
        if (file) formData.append('file', file);

        try {
            await axios.post('/api/patient/bills', formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data'
                }
            });
            setShowForm(false);
            fetchBills();
        } catch (err) {
            alert('Failed to add bill');
        }
    };

    return (
        <div>
            <Header />
            <div className="container fade-in">
                <button onClick={() => navigate('/')} className="btn" style={{ background: 'none', border: 'none', color: '#6b7280', padding: '0', marginBottom: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    &larr; Back to Dashboard
                </button>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h2>My Bills</h2>
                    {!user?.isInsuranceOfficerViewing && (
                        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
                            {showForm ? 'Cancel' : '+ New Bill'}
                        </button>
                    )}
                </div>

                {showForm && (
                    <div className="card" style={{ marginBottom: '20px' }}>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Date</label>
                                <input type="date" className="form-control" value={newBill.date} onChange={e => setNewBill({ ...newBill, date: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label>Hospital Name</label>
                                <input className="form-control" value={newBill.hospitalName} onChange={e => setNewBill({ ...newBill, hospitalName: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label>Amount (INR)</label>
                                <input type="number" className="form-control" value={newBill.amount} onChange={e => setNewBill({ ...newBill, amount: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label>Status</label>
                                <select className="form-control" value={newBill.paymentStatus} onChange={e => setNewBill({ ...newBill, paymentStatus: e.target.value })}>
                                    <option>Paid</option>
                                    <option>Pending</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Upload Bill</label>
                                <input type="file" className="form-control" onChange={e => setFile(e.target.files[0])} />
                            </div>
                            <button type="submit" className="btn btn-primary">Save Bill</button>
                        </form>
                    </div>
                )}

                {loading ? <p>Loading...</p> : (
                    <div className="card">
                        <div className="table-responsive">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Hospital</th>
                                        <th>Amount</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {bills.map(b => (
                                        <tr key={b._id}>
                                            <td>{new Date(b.date).toLocaleDateString()}</td>
                                            <td>{b.hospitalName}</td>
                                            <td>₹{b.amount}</td>
                                            <td>
                                                <span style={{
                                                    padding: '5px 10px',
                                                    borderRadius: '20px',
                                                    background: b.paymentStatus === 'Paid' ? '#d1fae5' : '#fee2e2',
                                                    color: b.paymentStatus === 'Paid' ? '#065f46' : '#991b1b',
                                                    fontSize: '0.8rem',
                                                    fontWeight: 'bold'
                                                }}>
                                                    {b.paymentStatus}
                                                </span>
                                            </td>
                                            <td>
                                                {b.filePath ? (
                                                    <div style={{ display: 'flex', gap: '5px' }}>
                                                        <a
                                                            href={b.filePath.startsWith('http') ? b.filePath : (b.filePath.replace(/\\/g, '/').startsWith('uploads/') ? `/${b.filePath.replace(/\\/g, '/')}` : `/uploads/${b.filePath.replace(/\\/g, '/')}`)}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="btn btn-primary"
                                                            style={{ padding: '5px 10px', fontSize: '0.8rem', textDecoration: 'none' }}
                                                        >
                                                            View
                                                        </a>
                                                        <a
                                                            href={b.filePath.startsWith('http') && b.filePath.includes('cloudinary.com') ? b.filePath.replace('/upload/', '/upload/fl_attachment/') : (b.filePath.startsWith('http') ? b.filePath : (b.filePath.replace(/\\/g, '/').startsWith('uploads/') ? `/${b.filePath.replace(/\\/g, '/')}` : `/uploads/${b.filePath.replace(/\\/g, '/')}`))}
                                                            download
                                                            className="btn btn-secondary"
                                                            style={{ padding: '5px 10px', fontSize: '0.8rem', textDecoration: 'none', background: '#6c757d', color: '#fff' }}
                                                        >
                                                            Download
                                                        </a>
                                                    </div>
                                                ) : <span>No File</span>}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Bills;

import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import { Check, ArrowLeft, Upload, CheckCircle } from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const plans = [
    {
        id: 'registration',
        name: '1st Registration',
        quality: 'Starter',
        gradient: 'linear-gradient(135deg, #6b7280, #9ca3af)', // Neutral gray
        cost: 'Free',
        isFree: true,
        time: 'Life Time',
        features: [
            { label: 'UMMID', value: 'Yes', included: true },
            { label: 'Records keeping', value: 'Yes', included: true },
            { label: 'Sharing with Physicians, HRs, Insurance companies etc', value: 'No', included: false },
            { label: 'Ad-Free', value: 'No', included: false },
            { label: 'UMMID verified Badge', value: 'No', included: false }
        ]
    },
    {
        id: 'silver',
        name: 'Silver',
        quality: 'Standard',
        gradient: 'linear-gradient(135deg, #3b82f6, #60a5fa)', // Light blue
        cost: '₹ 200.00',
        isFree: false,
        time: '1 Year',
        features: [
            { label: 'UMMID', value: 'Yes', included: true },
            { label: 'Records keeping', value: 'Yes', included: true },
            { label: 'Sharing with Physicians, HRs, Insurance companies etc', value: 'Yes', included: true },
            { label: 'Ad-Free', value: 'No', included: false },
            { label: 'UMMID verified Badge', value: 'No', included: false }
        ]
    },
    {
        id: 'gold',
        name: 'Gold',
        quality: 'Premium',
        gradient: 'linear-gradient(135deg, var(--primary-color), #818cf8)', // UI Primary Theme
        cost: '₹ 300.00',
        isFree: false,
        time: '1 Year',
        features: [
            { label: 'UMMID', value: 'Yes', included: true },
            { label: 'Records keeping', value: 'Yes', included: true },
            { label: 'Sharing with Physicians, HRs, Insurance companies etc', value: 'Yes', included: true },
            { label: 'Ad-Free', value: 'Yes', included: true },
            { label: 'UMMID verified Badge', value: 'No', included: false }
        ]
    },
    {
        id: 'platinum',
        name: 'Platinum',
        quality: 'Ultimate',
        gradient: 'linear-gradient(135deg, var(--secondary-color), #34d399)', // UI Secondary Theme
        cost: '₹ 500.00',
        isFree: false,
        time: '1 Year',
        features: [
            { label: 'UMMID', value: 'Yes', included: true },
            { label: 'Records keeping', value: 'Yes', included: true },
            { label: 'Sharing with Physicians, HRs, Insurance companies etc', value: 'Yes', included: true },
            { label: 'Ad-Free', value: 'Yes', included: true },
            { label: 'UMMID verified Badge', value: 'Yes', included: true }
        ]
    }
];

const Upgrade = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(0); // 0: plans, 1: billing, 2: payment
    const [selectedPlan, setSelectedPlan] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [billingDetails, setBillingDetails] = useState({
        name: '',
        email: '',
        address: '',
        phone: ''
    });

    const [paymentDetails, setPaymentDetails] = useState({
        transactionId: '',
        screenshot: null
    });

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            const user = JSON.parse(userStr);
            setBillingDetails({
                name: `${user.firstName || ''} ${user.lastName || ''}`.trim(),
                email: user.email || '',
                address: user.address || '',
                phone: user.mobile || ''
            });
        }
    }, []);

    const handlePlanSelect = (plan) => {
        setSelectedPlan(plan);
        setStep(1);
        setError('');
    };

    const handleBillingSubmit = (e) => {
        e.preventDefault();
        setStep(2);
    };

    const handlePaymentSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const token = localStorage.getItem('token');
            const formData = new FormData();
            formData.append('planId', selectedPlan.id);
            formData.append('transactionId', paymentDetails.transactionId);
            formData.append('billingName', billingDetails.name);
            formData.append('billingEmail', billingDetails.email);
            formData.append('billingAddress', billingDetails.address);
            formData.append('billingPhone', billingDetails.phone);

            if (paymentDetails.screenshot) {
                formData.append('screenshot', paymentDetails.screenshot);
            }

            const res = await axios.post('/api/patient/upgrade', formData, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            // Update user in local storage
            localStorage.setItem('user', JSON.stringify(res.data.user));

            // Navigate to profile
            navigate('/profile');

            // Force reload to ensure header badge updates (if any)
            window.location.reload();

        } catch (err) {
            setError(err.response?.data?.error || err.message || 'Failed to upgrade. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#fafafa', paddingBottom: '60px' }}>
            <Header />
            <div className="container fade-in" style={{ maxWidth: '1000px', margin: '30px auto 0 auto', padding: '0 15px' }}>

                {step === 0 && (
                    <>
                        <div style={{ marginBottom: '30px', textAlign: 'center' }}>
                            <h2 style={{ fontSize: '2rem', color: '#1f2937', fontWeight: '700', marginBottom: '8px' }}>Choose your plan</h2>
                            <p style={{ color: '#4b5563', fontSize: '1rem' }}>Downgrade or upgrade at any time to fit your health tracking needs.</p>
                        </div>

                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                            gap: '16px',
                            alignItems: 'start'
                        }}>
                            {plans.map((plan) => (
                                <div key={plan.id} style={{
                                    position: 'relative',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    height: '100%'
                                }}>
                                    <div style={{
                                        border: '1px solid #e5e7eb',
                                        borderRadius: '12px',
                                        overflow: 'hidden',
                                        backgroundColor: 'white',
                                        boxShadow: '0 2px 4px -1px rgba(0, 0, 0, 0.05)',
                                        position: 'relative',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        flex: 1,
                                        transition: 'transform 0.2s, box-shadow 0.2s',
                                    }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.transform = 'translateY(-2px)';
                                            e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1)';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.transform = 'none';
                                            e.currentTarget.style.boxShadow = '0 2px 4px -1px rgba(0, 0, 0, 0.05)';
                                        }}
                                    >
                                        {/* Card Header Gradient */}
                                        <div style={{
                                            background: plan.gradient,
                                            padding: '16px',
                                            color: 'white',
                                            minHeight: '80px',
                                            position: 'relative'
                                        }}>
                                            <h3 style={{ fontSize: '1.2rem', fontWeight: '800', margin: '0 0 4px 0', letterSpacing: '0.5px' }}>{plan.name}</h3>
                                            <p style={{ margin: 0, opacity: 0.9, fontSize: '0.85rem', fontWeight: '600' }}>{plan.quality}</p>
                                        </div>

                                        {/* Card Body containing features */}
                                        <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                            {/* Cost Row */}
                                            <div style={{ paddingBottom: '12px', borderBottom: '1px solid #f3f4f6' }}>
                                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: '500' }}>Monthly price</div>
                                                <div style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--primary-color)' }}>{plan.cost}</div>
                                            </div>

                                            {/* Time Row */}
                                            <div style={{ padding: '12px 0', borderBottom: '1px solid #f3f4f6' }}>
                                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: '500' }}>Time</div>
                                                <div style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--text-color)' }}>{plan.time}</div>
                                            </div>

                                            {/* Other Features */}
                                            {plan.features.map((feature, idx) => (
                                                <div key={idx} style={{
                                                    padding: '12px 0',
                                                    borderBottom: idx === plan.features.length - 1 ? 'none' : '1px solid #f3f4f6',
                                                    flex: idx === plan.features.length - 1 ? 1 : 'none'
                                                }}>
                                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: '500', lineHeight: '1.3' }}>{feature.label}</div>
                                                    <div style={{
                                                        fontSize: '0.95rem',
                                                        fontWeight: '700',
                                                        color: feature.included ? 'var(--text-color)' : '#d1d5db',
                                                    }}>
                                                        {feature.value}
                                                    </div>
                                                </div>
                                            ))}

                                            {/* Action Button */}
                                            <div style={{ marginTop: 'auto', paddingTop: '16px' }}>
                                                <button
                                                    onClick={() => handlePlanSelect(plan)}
                                                    style={{
                                                        width: '100%',
                                                        padding: '10px 0',
                                                        backgroundColor: 'var(--primary-color)',
                                                        color: 'white',
                                                        border: 'none',
                                                        borderRadius: '6px',
                                                        fontSize: '0.95rem',
                                                        fontWeight: '700',
                                                        cursor: 'pointer',
                                                        transition: 'all 0.2s',
                                                    }}
                                                    onMouseEnter={(e) => {
                                                        e.currentTarget.style.backgroundColor = '#4338ca';
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        e.currentTarget.style.backgroundColor = 'var(--primary-color)';
                                                    }}>
                                                    Choose Plan
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div style={{ textAlign: 'center', marginTop: '40px', paddingBottom: '20px' }}>
                            <button
                                className="btn"
                                onClick={() => navigate(-1)}
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', backgroundColor: '#e2e8f0', color: '#475569', fontWeight: 'bold' }}
                            >
                                <ArrowLeft size={16} /> Back
                            </button>
                        </div>
                    </>
                )}

                {step === 1 && selectedPlan && (
                    <div className="card fade-in" style={{ maxWidth: '600px', margin: '0 auto', padding: '30px' }}>
                        <button
                            onClick={() => setStep(0)}
                            style={{ background: 'none', border: 'none', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', cursor: 'pointer', marginBottom: '20px', fontSize: '0.9rem', fontWeight: '600' }}
                        >
                            <ArrowLeft size={16} style={{ marginRight: '5px' }} /> Back to Plans
                        </button>

                        <h2 style={{ marginBottom: '20px', color: '#1f2937' }}>Billing Details</h2>
                        <div style={{ background: '#f9fafb', padding: '15px', borderRadius: '8px', marginBottom: '25px', border: '1px solid #e5e7eb' }}>
                            <strong>Selected Plan: </strong> {selectedPlan.name} ({selectedPlan.cost})
                        </div>

                        <form onSubmit={handleBillingSubmit}>
                            <div className="form-group">
                                <label>Billing Name</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    name="billingName"
                                    value={billingDetails.name}
                                    onChange={(e) => setBillingDetails({ ...billingDetails, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Email Address</label>
                                <input
                                    type="email"
                                    className="form-control"
                                    name="billingEmail"
                                    value={billingDetails.email}
                                    onChange={(e) => setBillingDetails({ ...billingDetails, email: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Billing Address</label>
                                <textarea
                                    className="form-control"
                                    name="billingAddress"
                                    value={billingDetails.address}
                                    onChange={(e) => setBillingDetails({ ...billingDetails, address: e.target.value })}
                                    rows="3"
                                    required
                                ></textarea>
                            </div>
                            <div className="form-group">
                                <label>Phone Number</label>
                                <input
                                    type="tel"
                                    className="form-control"
                                    name="billingPhone"
                                    value={billingDetails.phone}
                                    onChange={(e) => setBillingDetails({ ...billingDetails, phone: e.target.value })}
                                    required
                                />
                            </div>

                            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>
                                Continue to Payment
                            </button>
                        </form>
                    </div>
                )}

                {step === 2 && selectedPlan && (
                    <div className="card fade-in" style={{ maxWidth: '600px', margin: '0 auto', padding: '30px', textAlign: 'center' }}>
                        <button
                            onClick={() => setStep(1)}
                            style={{ background: 'none', border: 'none', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', cursor: 'pointer', marginBottom: '20px', fontSize: '0.9rem', fontWeight: '600' }}
                        >
                            <ArrowLeft size={16} style={{ marginRight: '5px' }} /> Back to Billing
                        </button>

                        <h2 style={{ marginBottom: '10px', color: '#1f2937' }}>Complete Your Payment</h2>
                        <p style={{ color: '#6b7280', marginBottom: '25px' }}>You are upgrading to <strong>{selectedPlan.name}</strong> for <strong>{selectedPlan.cost}</strong></p>

                        {!selectedPlan.isFree ? (
                            <>
                                <div style={{
                                    background: '#f9fafb',
                                    padding: '24px',
                                    borderRadius: '12px',
                                    border: '2px dashed #d1d5db',
                                    marginBottom: '30px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center'
                                }}>
                                    <h3 style={{ fontSize: '1.2rem', marginBottom: '16px', color: '#374151' }}>Scan QR to Pay</h3>

                                    {/* Place QR Code Image Here */}
                                    <div style={{ width: '250px', height: '250px', background: 'white', borderRadius: '8px', padding: '10px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', marginBottom: '16px' }}>
                                        <div style={{ width: '100%', height: '100%', overflow: 'hidden', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <img
                                                src="/payment_qr.jpg"
                                                alt="Payment QR Code"
                                                style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.4)' }}
                                                onError={(e) => {
                                                    e.target.onerror = null;
                                                    e.target.src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'><rect width='200' height='200' fill='%23f3f4f6'/><text x='50%' y='50%' font-family='sans-serif' font-size='14' text-anchor='middle' alignment-baseline='middle' fill='%236b7280'>Missing payment_qr.jpg in public folder</text></svg>";
                                                }}
                                            />
                                        </div>
                                    </div>
                                    <p style={{ fontSize: '0.9rem', color: '#4b5563', backgroundColor: '#e5e7eb', padding: '6px 16px', borderRadius: '16px' }}>UPI ID: sumitkarad19-2@oksbi</p>
                                </div>

                                {error && <div style={{ color: '#dc2626', background: '#fee2e2', padding: '12px', borderRadius: '8px', marginBottom: '20px', textAlign: 'left' }}>{error}</div>}

                                <form onSubmit={handlePaymentSubmit} style={{ textAlign: 'left' }}>
                                    <div className="form-group">
                                        <label>Transaction ID / UTR Number <span style={{ color: 'red' }}>*</span></label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={paymentDetails.transactionId}
                                            onChange={(e) => setPaymentDetails({ ...paymentDetails, transactionId: e.target.value })}
                                            placeholder="e.g. 30129482..."
                                            required
                                        />
                                    </div>

                                    <div className="form-group" style={{ marginBottom: '25px' }}>
                                        <label>Upload Payment Screenshot <span style={{ color: 'red' }}>*</span></label>
                                        <div style={{ border: '1px solid #d1d5db', padding: '12px', borderRadius: '8px', display: 'flex', alignItems: 'center' }}>
                                            <Upload size={18} style={{ marginRight: '10px', color: '#6b7280' }} />
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={(e) => setPaymentDetails({ ...paymentDetails, screenshot: e.target.files[0] })}
                                                required
                                                style={{ width: '100%' }}
                                            />
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                        style={{ width: '100%', fontSize: '1.05rem', padding: '14px 0', opacity: loading ? 0.7 : 1 }}
                                        disabled={loading}
                                    >
                                        {loading ? 'Processing Upgrade...' : 'Confirm Payment & Upgrade'}
                                    </button>
                                </form>
                            </>
                        ) : (
                            <div style={{ textAlign: 'center', padding: '40px 0' }}>
                                <CheckCircle size={60} color="#10b981" style={{ margin: '0 auto 20px auto' }} />
                                <h3 style={{ marginBottom: '20px' }}>Your Selected Plan is Free!</h3>
                                <button
                                    onClick={handlePaymentSubmit}
                                    className="btn btn-primary"
                                    style={{ width: '100%' }}
                                    disabled={loading}
                                >
                                    {loading ? 'Activating...' : 'Activate Free Plan'}
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Upgrade;

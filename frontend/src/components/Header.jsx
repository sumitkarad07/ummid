import { Link, useNavigate } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';
import { CheckCircle2 } from 'lucide-react';

const Header = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user'));

    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('doctorToken');
        localStorage.removeItem('doctorUser');
        navigate('/login');
    };

    return (
        <header>
            <div className="container header-content">
                <div className="logo" style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <img src="/logo.jpg" alt="Logo" style={{ height: '70px', width: 'auto' }} />
                    <h1 style={{ margin: 0, fontSize: '1.8rem', color: 'var(--primary-color)', fontWeight: '700', letterSpacing: '0.5px' }}>UMMID</h1>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    {(user?.isDoctorViewing || user?.isInsuranceOfficerViewing) && (
                        <span style={{ backgroundColor: '#fef08a', color: '#854d0e', padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 'bold' }}>
                            View Only ({user?.isInsuranceOfficerViewing ? 'Insurance Officer' : 'Doctor'})
                        </span>
                    )}
                    <span>Welcome, <strong>{user?.firstName}</strong></span>
                    <div style={{ position: 'relative' }} ref={dropdownRef}>
                        <div
                            onClick={() => setShowDropdown(!showDropdown)}
                            style={{ width: '40px', height: '40px', borderRadius: '50%', overflow: 'hidden', cursor: 'pointer', border: '2px solid var(--primary-color)', position: 'relative' }}
                        >
                            <img
                                src={user?.profilePhoto || 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png'}
                                alt="Profile"
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                        </div>
                        {user?.plan && user.plan !== 'registration' && user?.role !== 'doctor' && user?.role !== 'insurance_officer' && (
                            <div style={{ position: 'absolute', bottom: '-2px', right: '-2px', backgroundColor: 'white', borderRadius: '50%', width: '16px', height: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 1px 2px rgba(0,0,0,0.2)' }}>
                                <CheckCircle2 size={16} color="#10b981" fill="#10b981" stroke="white" />
                            </div>
                        )}
                        {showDropdown && (
                            <div style={{ position: 'absolute', top: '50px', right: '0', backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', zIndex: 10, width: '150px' }}>
                                <Link to="/profile" style={{ display: 'block', padding: '10px 15px', color: '#374151', textDecoration: 'none', borderBottom: '1px solid #e5e7eb' }}>Profile</Link>
                                {!user?.isDoctorViewing && !user?.isInsuranceOfficerViewing && (
                                    <>
                                        {(user?.role !== 'doctor' && user?.role !== 'insurance_officer') && (
                                            <Link to="/upgrade" style={{ display: 'block', padding: '10px 15px', color: '#374151', textDecoration: 'none', borderBottom: '1px solid #e5e7eb' }}>Upgrade</Link>
                                        )}
                                        <button
                                            onClick={handleLogout}
                                            style={{ width: '100%', display: 'block', padding: '10px 15px', background: 'none', border: 'none', color: '#ef4444', textAlign: 'left', cursor: 'pointer', fontSize: '1rem' }}
                                        >
                                            Logout
                                        </button>
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;

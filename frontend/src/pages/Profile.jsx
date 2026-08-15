import { useState, useEffect } from 'react';
import Header from '../components/Header';
import { User, Mail, Phone, MapPin, Edit, ShieldCheck, ArrowLeft } from 'lucide-react';
import Cropper from 'react-easy-crop';
import getCroppedImg from '../utils/cropImage';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        address: '',
        mobile: ''
    });
    const [profilePhoto, setProfilePhoto] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Cropper states
    const [imageSrc, setImageSrc] = useState(null);
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

    const currentUser = JSON.parse(localStorage.getItem('user'));

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('/api/patient/profile', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            setProfile(res.data);
            setFormData({
                address: res.data.address || '',
                mobile: res.data.mobile || ''
            });
        } catch (err) {
            setError(err.response?.data?.error || err.message || 'Failed to load profile');
        } finally {
            setLoading(false);
        }
    };

    const handleEditToggle = () => {
        setIsEditing(!isEditing);
        setError('');
        setImageSrc(null);
        setProfilePhoto(null);
    };

    const readFile = (file) => {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.addEventListener('load', () => resolve(reader.result), false);
            reader.readAsDataURL(file);
        });
    };

    const handleFileChange = async (e) => {
        if (e.target.files && e.target.files.length > 0) {
            const file = e.target.files[0];
            let imageDataUrl = await readFile(file);
            setImageSrc(imageDataUrl);
            // clear the input value so the same file can be selected again if cancelled
            e.target.value = null;
        }
    };

    const onCropComplete = (croppedArea, croppedAreaPixels) => {
        setCroppedAreaPixels(croppedAreaPixels);
    };

    const showCroppedImage = async () => {
        try {
            const croppedBlob = await getCroppedImg(
                imageSrc,
                croppedAreaPixels,
                0
            );
            const file = new File([croppedBlob], 'profile.jpg', { type: 'image/jpeg' });
            setProfilePhoto(file);
            setImageSrc(null);
        } catch (e) {
            console.error(e);
            setError('Failed to crop image');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const formDataObj = new FormData();
            formDataObj.append('address', formData.address);
            formDataObj.append('mobile', formData.mobile);
            if (profilePhoto) {
                formDataObj.append('profilePhoto', profilePhoto);
            }

            const res = await axios.put('/api/patient/profile', formDataObj, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = res.data;
            setProfile(data.user);
            setIsEditing(false);
            setProfilePhoto(null);
            // Update local storage user details if needed for header
            const user = JSON.parse(localStorage.getItem('user'));
            user.profilePhoto = data.user.profilePhoto || user.profilePhoto;
            user.mobile = data.user.mobile || user.mobile;
            user.address = data.user.address || user.address;
            localStorage.setItem('user', JSON.stringify(user));
            // Reload to reflect changes in header
            window.location.reload();
        } catch (err) {
            setError(err.response?.data?.error || err.message || 'Failed to update profile');
        }
    };

    if (loading) return <div><Header /><div className="container" style={{ textAlign: 'center', marginTop: '50px' }}>Loading...</div></div>;

    return (
        <div>
            <Header />

            {/* Cropper Modal Overlay */}
            {imageSrc && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 1000, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ position: 'relative', width: '90%', maxWidth: '600px', height: '60vh', backgroundColor: '#333', borderRadius: '8px', overflow: 'hidden' }}>
                        <Cropper
                            image={imageSrc}
                            crop={crop}
                            zoom={zoom}
                            aspect={1}
                            cropShape="round"
                            showGrid={false}
                            onCropChange={setCrop}
                            onZoomChange={setZoom}
                            onCropComplete={onCropComplete}
                        />
                    </div>
                    <div style={{ padding: '20px', display: 'flex', gap: '15px' }}>
                        <button className="btn" onClick={() => setImageSrc(null)} style={{ backgroundColor: '#f1f5f9', color: '#334155' }}>Cancel</button>
                        <button className="btn btn-primary" onClick={showCroppedImage}>Crop & Save Image</button>
                    </div>
                </div>
            )}

            <div className="container fade-in">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h2 style={{ color: 'var(--text-color)', fontSize: '1.8rem' }}>My Profile</h2>
                    {!currentUser?.isDoctorViewing && (
                        <button
                            onClick={handleEditToggle}
                            className="btn btn-primary"
                            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                        >
                            <Edit size={16} />
                            {isEditing ? 'Cancel Edit' : 'Edit Profile'}
                        </button>
                    )}
                </div>

                {error && <div style={{ color: '#ef4444', backgroundColor: '#fee2e2', padding: '10px 15px', borderRadius: '4px', marginBottom: '15px' }}>{error}</div>}

                <div className="card" style={{ maxWidth: '650px', margin: '0 auto', borderTop: '4px solid var(--primary-color)', position: 'relative' }}>

                    {/* Background Pattern for Header area of Card */}
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '100px', backgroundColor: 'var(--bg-color)', borderTopLeftRadius: 'var(--border-radius)', borderTopRightRadius: 'var(--border-radius)', zIndex: 0 }}></div>

                    <div style={{ textAlign: 'center', position: 'relative', zIndex: 1, marginBottom: '30px', paddingTop: '20px' }}>
                        <div style={{ display: 'inline-block', padding: '4px', backgroundColor: 'white', borderRadius: '50%', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', position: 'relative' }}>
                            <img
                                src={profilePhoto ? URL.createObjectURL(profilePhoto) : (profile?.profilePhoto || 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png')}
                                alt="Profile"
                                style={{ width: '130px', height: '130px', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--primary-color)' }}
                            />
                            {profilePhoto && (
                                <div style={{ position: 'absolute', bottom: 5, right: 5, background: 'var(--secondary-color)', borderRadius: '50%', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', border: '2px solid white' }}>✓</div>
                            )}
                        </div>
                        {!isEditing && (
                            <div style={{ marginTop: '15px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                    <h3 style={{ margin: 0, color: 'var(--text-color)', fontSize: '1.5rem' }}>{profile?.firstName} {profile?.lastName}</h3>
                                    {profile?.isVerified && (
                                        <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#ecfdf5', padding: '4px 8px', borderRadius: '12px', border: '1px solid #10b981' }}>
                                            <ShieldCheck size={16} color="#10b981" />
                                            <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 'bold', marginLeft: '4px' }}>UMMID Verified</span>
                                        </div>
                                    )}
                                </div>
                                <p style={{ margin: '5px 0 0', color: 'var(--text-muted)' }}>{profile?.email}</p>
                            </div>
                        )}
                    </div>

                    {!isEditing ? (
                        <div style={{ display: 'grid', gap: '20px', padding: '0 20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', paddingBottom: '15px', borderBottom: '1px solid #e5e7eb' }}>
                                <div style={{ backgroundColor: '#e0e7ff', padding: '10px', borderRadius: '50%' }}>
                                    <Phone size={24} color="var(--primary-color)" />
                                </div>
                                <div>
                                    <span style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Mobile No</span>
                                    <strong style={{ fontSize: '1.1rem' }}>{profile?.mobile}</strong>
                                </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', paddingBottom: '15px', borderBottom: '1px solid #e5e7eb' }}>
                                <div style={{ backgroundColor: '#e0e7ff', padding: '10px', borderRadius: '50%' }}>
                                    <MapPin size={24} color="var(--primary-color)" />
                                </div>
                                <div>
                                    <span style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Address</span>
                                    <strong style={{ fontSize: '1.1rem' }}>{profile?.address}</strong>
                                </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginTop: '5px', padding: '15px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
                                <div style={{ backgroundColor: '#dbeafe', padding: '10px', borderRadius: '50%' }}>
                                    <User size={24} color="#2563eb" />
                                </div>
                                <div>
                                    <span style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>UMMID-Id</span>
                                    <strong style={{ color: '#2563eb', fontSize: '1.25rem' }}>{profile?.ummidId || 'N/A'}</strong>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '0 10px' }}>
                            <div className="form-group">
                                <label>Profile Photo</label>
                                <input type="file" accept="image/*" onChange={handleFileChange} className="form-control" style={{ padding: '8px' }} />
                            </div>
                            <div className="form-group">
                                <label>Mobile No</label>
                                <input
                                    type="text"
                                    value={formData.mobile}
                                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                                    className="form-control"
                                    required
                                    placeholder="Enter your mobile number"
                                />
                            </div>
                            <div className="form-group">
                                <label>Address</label>
                                <textarea
                                    value={formData.address}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                    className="form-control"
                                    rows="4"
                                    required
                                    placeholder="Enter your full address"
                                />
                            </div>
                            <button type="submit" className="btn btn-primary" style={{ marginTop: '10px', padding: '14px', fontSize: '1.1rem', width: '100%' }}>
                                Save Changes
                            </button>
                        </form>
                    )}
                </div>

                <div style={{ textAlign: 'center', marginTop: '30px', paddingBottom: '30px' }}>
                    <button
                        className="btn"
                        onClick={() => navigate(-1)}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', backgroundColor: '#e2e8f0', color: '#475569', fontWeight: 'bold' }}
                    >
                        <ArrowLeft size={16} /> Back
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Profile;

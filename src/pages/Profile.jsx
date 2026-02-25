import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    User, Mail, MapPin, Briefcase, Camera, Check, X, Save
} from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const Profile = () => {
    const [isEditing, setIsEditing] = useState(false);
    const [savedUser, setSavedUser] = useLocalStorage('sahayak_user_profile', {
        name: "Prof. Thilak",
        email: "thilak@sahayak.ai",
        title: "Educational Architect & AI Mentor",
        location: "Hyderabad, India",
        joined: "February 2026",
        avatar: "T"
    });

    const [tempUser, setTempUser] = useState(savedUser);

    const handleSave = () => {
        setSavedUser(tempUser);
        setIsEditing(false);
    };

    const handleCancel = () => {
        setTempUser(savedUser);
        setIsEditing(false);
    };

    const inputStyle = {
        width: '100%',
        padding: '0.8rem 1rem',
        borderRadius: '12px',
        border: '2px solid #e2e8f0',
        fontSize: '1rem',
        outline: 'none',
        transition: 'border-color 0.2s',
        marginBottom: '1rem'
    };

    return (
        <div style={{ maxWidth: '800px', margin: '2rem auto', padding: '0 1rem' }}>
            <motion.header
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card"
                style={{
                    padding: '4rem 3rem',
                    background: 'white',
                    color: '#1e293b',
                    borderRadius: '40px',
                    boxShadow: '0 30px 60px rgba(0,0,0,0.08)',
                    border: '1px solid #f1f5f9',
                    textAlign: 'center',
                    position: 'relative',
                    overflow: 'hidden'
                }}
            >
                {/* Subtle Decorative Element */}
                <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '150px',
                    background: 'linear-gradient(135deg, rgba(99,102,241,0.05) 0%, rgba(236,72,153,0.05) 100%)',
                    zIndex: 0
                }}></div>

                <div style={{ position: 'relative', zIndex: 1 }}>
                    <div style={{
                        width: '140px', height: '140px', borderRadius: '45px',
                        background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '4rem', fontWeight: '800', color: 'white',
                        margin: '0 auto 2.5rem',
                        boxShadow: '0 20px 40px rgba(99,102,241,0.25)',
                        border: '6px solid white',
                        position: 'relative'
                    }}>
                        {savedUser.avatar}
                        {isEditing && (
                            <div style={{
                                position: 'absolute', bottom: '-10px', right: '-10px',
                                background: 'white', padding: '8px', borderRadius: '50%',
                                boxShadow: '0 4px 10px rgba(0,0,0,0.1)', cursor: 'pointer',
                                color: '#6366f1'
                            }}>
                                <Camera size={20} />
                            </div>
                        )}
                    </div>

                    <div style={{ marginBottom: '2.5rem' }}>
                        <AnimatePresence mode="wait">
                            {isEditing ? (
                                <motion.div
                                    key="edit"
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    style={{ maxWidth: '400px', margin: '0 auto' }}
                                >
                                    <input
                                        style={{ ...inputStyle, fontSize: '1.5rem', fontWeight: '700', textAlign: 'center' }}
                                        value={tempUser.name}
                                        onChange={e => setTempUser({ ...tempUser, name: e.target.value })}
                                        placeholder="Full Name"
                                    />
                                    <input
                                        style={{ ...inputStyle, color: '#6366f1', fontWeight: '600', textAlign: 'center' }}
                                        value={tempUser.title}
                                        onChange={e => setTempUser({ ...tempUser, title: e.target.value })}
                                        placeholder="Professional Title"
                                    />
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="display"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                >
                                    <h1 style={{
                                        margin: '0 0 0.5rem 0',
                                        fontSize: '3.2rem',
                                        fontWeight: '900',
                                        color: '#0f172a',
                                        letterSpacing: '-0.03em',
                                        lineHeight: 1
                                    }}>
                                        {savedUser.name}
                                    </h1>
                                    <p style={{
                                        margin: 0,
                                        fontSize: '1.4rem',
                                        fontWeight: '600',
                                        color: '#6366f1',
                                        letterSpacing: '-0.01em'
                                    }}>
                                        {savedUser.title}
                                    </p>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    <div style={{
                        display: 'flex',
                        gap: '2rem',
                        justifyContent: 'center',
                        flexWrap: 'wrap',
                        marginBottom: '3rem',
                        padding: '1.5rem',
                        background: '#f8fafc',
                        borderRadius: '24px',
                        border: '1px solid #f1f5f9'
                    }}>
                        {isEditing ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', width: '100%', maxWidth: '400px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <MapPin size={18} color="#94a3b8" />
                                    <input
                                        style={{ ...inputStyle, marginBottom: 0 }}
                                        value={tempUser.location}
                                        onChange={e => setTempUser({ ...tempUser, location: e.target.value })}
                                        placeholder="Location"
                                    />
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <Mail size={18} color="#94a3b8" />
                                    <input
                                        style={{ ...inputStyle, marginBottom: 0 }}
                                        value={tempUser.email}
                                        onChange={e => setTempUser({ ...tempUser, email: e.target.value })}
                                        placeholder="Email Address"
                                    />
                                </div>
                            </div>
                        ) : (
                            <>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1.05rem', color: '#64748b', fontWeight: '500' }}>
                                    <MapPin size={20} color="#94a3b8" /> {savedUser.location}
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1.05rem', color: '#64748b', fontWeight: '500' }}>
                                    <Mail size={20} color="#94a3b8" /> {savedUser.email}
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1.05rem', color: '#64748b', fontWeight: '500' }}>
                                    <Briefcase size={20} color="#94a3b8" /> Joined {savedUser.joined}
                                </div>
                            </>
                        )}
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                        {isEditing ? (
                            <>
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={handleSave}
                                    style={{
                                        padding: '1.2rem 3rem',
                                        fontSize: '1.1rem',
                                        borderRadius: '20px',
                                        background: 'linear-gradient(135deg, #10b981, #059669)',
                                        border: 'none',
                                        color: 'white',
                                        fontWeight: '700',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        cursor: 'pointer',
                                        boxShadow: '0 10px 20px rgba(16,185,129,0.2)'
                                    }}
                                >
                                    <Save size={20} /> Save Changes
                                </motion.button>
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={handleCancel}
                                    style={{
                                        padding: '1.2rem 3rem',
                                        fontSize: '1.1rem',
                                        borderRadius: '20px',
                                        background: '#f1f5f9',
                                        border: 'none',
                                        color: '#64748b',
                                        fontWeight: '700',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        cursor: 'pointer'
                                    }}
                                >
                                    <X size={20} /> Cancel
                                </motion.button>
                            </>
                        ) : (
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setIsEditing(true)}
                                style={{
                                    padding: '1.2rem 4rem',
                                    fontSize: '1.1rem',
                                    borderRadius: '20px',
                                    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                                    border: 'none',
                                    color: 'white',
                                    fontWeight: '700',
                                    boxShadow: '0 15px 30px rgba(99,102,241,0.3)',
                                    cursor: 'pointer'
                                }}
                            >
                                Edit Profile Details
                            </motion.button>
                        )}
                    </div>
                </div>
            </motion.header>
        </div>
    );
};

export default Profile;

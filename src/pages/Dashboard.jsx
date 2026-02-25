import React from 'react';
import { motion } from 'framer-motion';
import {
    PlusCircle,
    FileText,
    Image as ImageIcon,
    PenTool,
    BookOpen,
    Search,
    BarChart2,
    Folder,
    ChevronRight,
    Sparkles
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLocalStorage } from '../hooks/useLocalStorage';

const Dashboard = () => {
    const [userProfile] = useLocalStorage('sahayak_user_profile', { name: "Prof. Thilak" });
    const greeting = `Namaste, ${userProfile.name}`;
    const date = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

    // Dynamic Stats from LocalStorage
    const [lessons] = useLocalStorage('sahayak_lessons', []);
    const [worksheets] = useLocalStorage('sahayak_worksheets', []);
    const [stories] = useLocalStorage('sahayak_stories', []);

    const featureCards = [
        {
            title: 'Input Hub',
            desc: 'Analyze curricula with AI to generate instant insights.',
            icon: PlusCircle,
            path: '/hub',
            gradient: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
            size: 'large'
        },
        {
            title: 'Digital Board',
            desc: 'Interactive tool for geometry, drawing, and AI shapes.',
            icon: PenTool,
            path: '/board',
            gradient: 'linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)',
            size: 'large'
        },
        {
            title: 'Worksheet Gen',
            desc: 'Custom practice sheets for any subject.',
            icon: FileText,
            path: '/worksheets',
            gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'
        },
        {
            title: 'Visual Aids',
            desc: 'Generate flowcharts and diagrams automatically.',
            icon: ImageIcon,
            path: '/visual-aids',
            gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
        },
        {
            title: 'Live Tests',
            desc: 'Real-time assessment and performance tracking.',
            icon: BarChart2,
            path: '/tests',
            gradient: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'
        },
        {
            title: 'Smart Dictionary',
            desc: 'AI-powered concept simplification.',
            icon: BookOpen,
            path: '/dictionary',
            gradient: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)'
        },
        {
            title: 'Local Stories',
            desc: 'Cultural context for abstract concepts.',
            icon: BookOpen,
            path: '/stories',
            gradient: 'linear-gradient(135deg, #f43f5e 0%, #e11d48 100%)'
        },
        {
            title: 'Media Search',
            desc: 'Safe, educational search for students.',
            icon: Search,
            path: '/search',
            gradient: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)'
        },
        {
            title: 'File Manager',
            desc: 'Resource organization simplified.',
            icon: Folder,
            path: '/files',
            gradient: 'linear-gradient(135deg, #64748b 0%, #475569 100%)'
        },
    ];

    const stats = [
        { label: 'Lessons Analyzed', val: lessons.length.toString().padStart(2, '0'), icon: Sparkles, color: '#6366f1' },
        { label: 'Worksheets Ready', val: worksheets.length.toString().padStart(2, '0'), icon: FileText, color: '#ec4899' },
        { label: 'Stories Created', val: stories.length.toString().padStart(2, '0'), icon: BookOpen, color: '#f59e0b' }
    ];

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const item = {
        hidden: { y: 20, opacity: 0 },
        show: { y: 0, opacity: 1 }
    };

    return (
        <div style={{ maxWidth: '1400px', margin: '0 auto', paddingBottom: '4rem' }}>
            {/* Hero Section */}
            <section style={{ marginBottom: '4rem', padding: '2rem 0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '2rem' }}>
                    <header>
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem' }}
                        >
                            <span style={{
                                padding: '6px 14px',
                                background: import.meta.env.VITE_GROQ_API_KEY ? 'var(--primary-light)' : '#fee2e2',
                                color: import.meta.env.VITE_GROQ_API_KEY ? 'var(--primary)' : '#ef4444',
                                borderRadius: '20px',
                                fontSize: '0.85rem',
                                fontWeight: '700',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px'
                            }}>
                                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'currentColor' }}></span>
                                {import.meta.env.VITE_GROQ_API_KEY ? 'AI Neural Core Active' : 'AI Offline (No Key)'}
                            </span>
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>• {date}</span>
                        </motion.div>
                        <motion.h1
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            style={{ fontSize: '3.5rem', fontWeight: '800', lineHeight: 1.1, letterSpacing: '-0.02em', marginBottom: '1rem' }}
                        >
                            {greeting}<span className="text-gradient">.</span>
                        </motion.h1>
                        <motion.p
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.1 }}
                            style={{ color: 'var(--text-muted)', fontSize: '1.25rem', maxWidth: '600px', lineHeight: 1.6 }}
                        >
                            Welcome to Sahayak. Your personal artificial intelligence is ready to help you craft an amazing learning experience today.
                        </motion.p>
                    </header>

                    {/* Stats/Quick Actions */}
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        {stats.map((s, i) => (
                            <motion.div
                                key={i}
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ delay: 0.2 + i * 0.1 }}
                                className="glass-card"
                                style={{ padding: '1.2rem', minWidth: '160px', display: 'flex', flexDirection: 'column', gap: '0.5rem', background: 'white', border: '1px solid rgba(0,0,0,0.05)' }}
                            >
                                <div style={{ color: s.color }}><s.icon size={18} /></div>
                                <div style={{ fontSize: '2rem', fontWeight: '900', color: '#1e293b' }}>{s.val}</div>
                                <div style={{ fontSize: '0.7rem', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{s.label}</div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Bento Grid */}
            <motion.div
                variants={container}
                initial="hidden"
                animate="show"
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                    gridAutoRows: 'minmax(200px, auto)',
                    gap: '1.5rem'
                }}
            >
                {featureCards.map((card, idx) => (
                    <Link
                        to={card.path}
                        key={idx}
                        style={{
                            textDecoration: 'none',
                            gridColumn: card.size === 'large' ? 'span 2' : 'span 1',
                            display: 'flex'
                        }}
                    >
                        <motion.div
                            variants={item}
                            whileHover={{ y: -10 }}
                            className="glass-card"
                            style={{
                                padding: '2rem',
                                flex: 1,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '1.5rem',
                                position: 'relative',
                                overflow: 'hidden',
                                border: '1px solid rgba(255, 255, 255, 0.4)',
                                background: 'white'
                            }}
                        >
                            {/* Decorative Background Gradient Blob */}
                            <div style={{
                                position: 'absolute',
                                top: '-20px',
                                right: '-20px',
                                width: '100px',
                                height: '100px',
                                background: card.gradient,
                                borderRadius: '50%',
                                filter: 'blur(40px)',
                                opacity: 0.15
                            }}></div>

                            <div style={{
                                width: '56px',
                                height: '56px',
                                borderRadius: '16px',
                                background: card.gradient,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: `0 8px 16px -4px rgba(0,0,0,0.1)`,
                                color: 'white'
                            }}>
                                <card.icon size={28} />
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                <h3 style={{ fontSize: '1.6rem', fontWeight: '700', color: '#1e293b' }}>{card.title}</h3>
                                <p style={{ color: 'var(--text-muted)', lineHeight: 1.5, fontSize: '0.95rem', maxWidth: card.size === 'large' ? '80%' : '100%' }}>
                                    {card.desc}
                                </p>
                            </div>

                            <div style={{
                                marginTop: 'auto',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                color: 'var(--text-muted)',
                                fontWeight: '600',
                                fontSize: '0.9rem'
                            }}>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    Launch Module <ChevronRight size={16} />
                                </span>
                                <div style={{
                                    padding: '4px 10px',
                                    background: '#f1f5f9',
                                    borderRadius: '8px',
                                    fontSize: '0.7rem',
                                    textTransform: 'uppercase'
                                }}>
                                    Stable
                                </div>
                            </div>
                        </motion.div>
                    </Link>
                ))}
            </motion.div>
        </div>
    );
};

export default Dashboard;

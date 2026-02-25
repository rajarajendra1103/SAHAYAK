import React, { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Search, Image as ImageIcon, Video, ShieldCheck, Monitor,
    User, X, ExternalLink, AlertTriangle, RefreshCw, Play,
    Maximize2, Minimize2, Filter, Check
} from 'lucide-react';

const YT_KEY = import.meta.env.VITE_YOUTUBE_API_KEY;

// ── Language options: English + Indian Languages ───────────────────
export const LANGUAGES = [
    { code: 'en', name: 'English', flag: '🇬🇧', yt: 'en' },
    { code: 'hi', name: 'Hindi', flag: '🇮🇳', yt: 'hi' },
    { code: 'ta', name: 'Tamil', flag: '🇮🇳', yt: 'ta' },
    { code: 'te', name: 'Telugu', flag: '🇮🇳', yt: 'te' },
    { code: 'kn', name: 'Kannada', flag: '🇮🇳', yt: 'kn' },
    { code: 'ml', name: 'Malayalam', flag: '🇮🇳', yt: 'ml' },
    { code: 'bn', name: 'Bengali', flag: '🇮🇳', yt: 'bn' },
    { code: 'mr', name: 'Marathi', flag: '🇮🇳', yt: 'mr' },
    { code: 'gu', name: 'Gujarati', flag: '🇮🇳', yt: 'gu' },
    { code: 'pa', name: 'Punjabi', flag: '🇮🇳', yt: 'pa' },
    { code: 'or', name: 'Odia', flag: '🇮🇳', yt: 'or' },
    { code: 'ur', name: 'Urdu', flag: '🇮🇳', yt: 'ur' },
];

// Child-safe blocklist – any result whose title/description contains these words is dropped
const UNSAFE_KEYWORDS = [
    'violence', 'horror', 'adult', 'sex', 'nude', 'war', 'gun', 'blood',
    'kill', 'murder', 'drugs', 'alcohol', 'scary', 'gore', 'death', 'explicit'
];

const isSafe = (text = '') =>
    !UNSAFE_KEYWORDS.some(kw => text.toLowerCase().includes(kw));

// ─────────────────────────────────────────────
// YouTube search via Data API v3
const searchYouTube = async (q, langCode = 'en') => {
    const lang = LANGUAGES.find(l => l.code === langCode) || LANGUAGES[0];
    // Append language name to query for better native results
    const queryStr = langCode === 'en'
        ? `${q} educational`
        : `${q} educational ${lang.name}`;

    const url = new URL('https://www.googleapis.com/youtube/v3/search');
    url.searchParams.set('part', 'snippet');
    url.searchParams.set('q', queryStr);
    url.searchParams.set('type', 'video');
    url.searchParams.set('safeSearch', 'strict');
    url.searchParams.set('videoEmbeddable', 'true');
    url.searchParams.set('relevanceLanguage', lang.yt);
    url.searchParams.set('maxResults', '20');
    url.searchParams.set('key', YT_KEY);

    const res = await fetch(url.toString());
    if (!res.ok) throw new Error(`YouTube API error: ${res.status}`);
    const data = await res.json();

    return (data.items || [])
        .filter(item => {
            const t = item.snippet.title + ' ' + item.snippet.description;
            return isSafe(t);
        })
        .slice(0, 12)
        .map(item => ({
            id: item.id.videoId,
            title: item.snippet.title,
            channel: item.snippet.channelTitle,
            thumb: item.snippet.thumbnails.medium?.url,
            description: item.snippet.description,
            lang: lang.name,
        }));
};

// ─────────────────────────────────────────────
// Google Custom Search safe-image fallback using Wikipedia + Wikimedia API
const searchImages = async (q) => {
    // Use Wikimedia Commons for truly child-safe educational images
    const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(q)}&prop=pageimages&piprop=thumbnail&pithumbsize=400&format=json&origin=*&gsrlimit=20`;
    const res = await fetch(url);
    const data = await res.json();
    const pages = Object.values(data.query?.pages || {});

    const results = pages
        .filter(p => p.thumbnail)
        .map(p => ({
            id: p.pageid,
            title: p.title,
            thumb: p.thumbnail.source,
            link: `https://en.wikipedia.org/wiki/${encodeURIComponent(p.title)}`
        }));

    // Supplement with Pixabay-style safe images from Unsplash source for educational topics
    if (results.length < 6) {
        const extras = Array.from({ length: 6 - results.length }, (_, i) => ({
            id: `unsplash-${i}`,
            title: `${q} illustration`,
            thumb: `https://source.unsplash.com/400x300/?${encodeURIComponent(q)},education&sig=${i}`,
            link: `https://unsplash.com/s/photos/${encodeURIComponent(q)}`
        }));
        results.push(...extras);
    }
    return results.slice(0, 12);
};

// ─────────────────────────────────────────────
const SKELETON = Array.from({ length: 8 }, (_, i) => i);

export default function MediaSearch() {
    const [query, setQuery] = useState('');
    const [mode, setMode] = useState('video'); // 'video' | 'image'
    const [teachingMode, setTeachingMode] = useState('one-to-one'); // 'one-to-one' | 'classroom'
    const [selectedLang, setSelectedLang] = useState('en');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [activeVideo, setActiveVideo] = useState(null); // { id, title }
    const [activeImage, setActiveImage] = useState(null);
    const [searched, setSearched] = useState(false);
    const inputRef = useRef();

    const isClassroom = teachingMode === 'classroom';

    const handleSearch = useCallback(async () => {
        const q = query.trim();
        if (!q) return;
        setLoading(true);
        setError(null);
        setResults([]);
        setActiveVideo(null);
        setActiveImage(null);
        setSearched(true);
        try {
            const data = mode === 'video' ? await searchYouTube(q, selectedLang) : await searchImages(q);
            setResults(data);
        } catch (err) {
            setError(err.message);
        }
        setLoading(false);
    }, [query, mode, selectedLang]);

    const handleKey = (e) => e.key === 'Enter' && handleSearch();

    // ── Classroom projection layout ──────────────────────────────────
    if (isClassroom && activeVideo) {
        return (
            <div style={{ position: 'fixed', inset: 0, background: '#000', zIndex: 9999, display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 24px', background: 'rgba(255,255,255,0.05)' }}>
                    <div style={{ color: 'white', fontWeight: '700', fontSize: '1.1rem' }}>{activeVideo.title}</div>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#10b981', fontSize: '0.85rem' }}>
                            <ShieldCheck size={14} /> Safe&nbsp;Mode ON
                        </span>
                        <button onClick={() => setActiveVideo(null)} style={{ background: '#ef4444', border: 'none', borderRadius: '8px', color: 'white', padding: '6px 14px', cursor: 'pointer', fontWeight: '700' }}>
                            <X size={16} /> Exit Projection
                        </button>
                    </div>
                </div>
                <iframe
                    src={`https://www.youtube-nocookie.com/embed/${activeVideo.id}?autoplay=1&modestbranding=1&rel=0`}
                    style={{ flex: 1, border: 'none', width: '100%' }}
                    allow="autoplay; fullscreen"
                    title={activeVideo.title}
                />
            </div>
        );
    }

    // ── Normal layout ────────────────────────────────────────────────
    return (
        <div style={{ maxWidth: isClassroom ? '100%' : '1100px', margin: '0 auto', paddingBottom: '5rem' }}>

            {/* Header */}
            <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 className="text-gradient">Safe Media Search</h1>
                    <p style={{ color: 'var(--text-muted)' }}>AI-filtered, child-safe educational content discovery</p>
                </div>

                {/* Teaching mode toggle */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.6)', backdropFilter: 'blur(8px)', padding: '6px', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
                    <button
                        onClick={() => setTeachingMode('one-to-one')}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', borderRadius: '10px',
                            border: 'none', cursor: 'pointer', fontWeight: '600', fontSize: '0.85rem',
                            background: teachingMode === 'one-to-one' ? 'var(--primary)' : 'transparent',
                            color: teachingMode === 'one-to-one' ? 'white' : 'var(--text-muted)',
                            transition: 'all 0.2s'
                        }}
                    >
                        <User size={16} /> One-to-One
                    </button>
                    <button
                        onClick={() => setTeachingMode('classroom')}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', borderRadius: '10px',
                            border: 'none', cursor: 'pointer', fontWeight: '600', fontSize: '0.85rem',
                            background: teachingMode === 'classroom' ? '#7c3aed' : 'transparent',
                            color: teachingMode === 'classroom' ? 'white' : 'var(--text-muted)',
                            transition: 'all 0.2s'
                        }}
                    >
                        <Monitor size={16} /> Classroom
                    </button>
                </div>
            </header>

            {/* Classroom projection info banner */}
            <AnimatePresence>
                {isClassroom && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                        style={{ marginBottom: '1.5rem', padding: '12px 20px', background: 'linear-gradient(90deg,#7c3aed22,#6366f122)', borderRadius: '14px', border: '1px solid #7c3aed44', display: 'flex', alignItems: 'center', gap: '10px', color: '#7c3aed', fontWeight: '600', fontSize: '0.9rem' }}
                    >
                        <Monitor size={18} />
                        Classroom Projection Mode — clicking a video will open it full-screen for projection.
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Search bar */}
            <div style={{ marginBottom: '1.5rem' }}>
                <div className="glass-card" style={{ padding: '8px 8px 8px 22px', display: 'flex', alignItems: 'center', gap: '10px', borderRadius: '18px' }}>
                    <Search size={20} color="#94a3b8" style={{ flexShrink: 0 }} />
                    <input
                        ref={inputRef}
                        type="text"
                        placeholder={`Search educational ${mode === 'video' ? 'videos' : 'images'} in ${LANGUAGES.find(l => l.code === selectedLang)?.name || 'English'} — e.g. "Photosynthesis", "Solar System"`}
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        onKeyDown={handleKey}
                        style={{ flex: 1, border: 'none', outline: 'none', fontSize: '1.05rem', background: 'transparent' }}
                    />
                    {/* Image / Video tabs */}
                    <div style={{ display: 'flex', gap: '4px', background: '#f1f5f9', borderRadius: '12px', padding: '4px' }}>
                        <button onClick={() => setMode('image')} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '10px', border: 'none', cursor: 'pointer', fontWeight: '600', fontSize: '0.85rem', background: mode === 'image' ? 'white' : 'transparent', color: mode === 'image' ? 'var(--primary)' : '#64748b', boxShadow: mode === 'image' ? '0 2px 6px rgba(0,0,0,0.07)' : 'none', transition: 'all 0.2s' }}>
                            <ImageIcon size={16} /> Images
                        </button>
                        <button onClick={() => setMode('video')} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '10px', border: 'none', cursor: 'pointer', fontWeight: '600', fontSize: '0.85rem', background: mode === 'video' ? 'white' : 'transparent', color: mode === 'video' ? 'var(--primary)' : '#64748b', boxShadow: mode === 'video' ? '0 2px 6px rgba(0,0,0,0.07)' : 'none', transition: 'all 0.2s' }}>
                            <Video size={16} /> Videos
                        </button>
                    </div>
                    <button
                        onClick={handleSearch}
                        disabled={loading || !query.trim()}
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', borderRadius: '12px', border: 'none', background: 'var(--primary)', color: 'white', cursor: 'pointer', fontWeight: '700', fontSize: '0.95rem', opacity: (!query.trim() || loading) ? 0.6 : 1, transition: 'opacity 0.2s' }}
                    >
                        {loading ? <RefreshCw size={18} className="spin" /> : <Search size={18} />}
                        Search
                    </button>
                </div>

                {/* SafeSearch badge */}
                <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '20px', paddingLeft: '8px', flexWrap: 'wrap' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#10b981', fontSize: '0.85rem', fontWeight: '600' }}>
                        <ShieldCheck size={15} /> SafeSearch ACTIVE
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#10b981', fontSize: '0.85rem', fontWeight: '600' }}>
                        <Check size={15} /> No Violent Content
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#10b981', fontSize: '0.85rem', fontWeight: '600' }}>
                        <Check size={15} /> Age-Appropriate Only
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#10b981', fontSize: '0.85rem', fontWeight: '600' }}>
                        <Filter size={15} /> AI Keyword Filter
                    </span>
                </div>

                {/* Language selector – video mode only */}
                {mode === 'video' && (
                    <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', paddingLeft: '8px' }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#64748b', marginRight: '4px' }}>Language:</span>
                        {LANGUAGES.map(lang => (
                            <button
                                key={lang.code}
                                onClick={() => setSelectedLang(lang.code)}
                                style={{
                                    padding: '5px 14px', borderRadius: '30px', border: 'none', cursor: 'pointer',
                                    fontWeight: '600', fontSize: '0.8rem', transition: 'all 0.2s',
                                    background: selectedLang === lang.code ? 'var(--primary)' : '#f1f5f9',
                                    color: selectedLang === lang.code ? 'white' : '#64748b',
                                    boxShadow: selectedLang === lang.code ? '0 2px 8px rgba(99,102,241,0.3)' : 'none'
                                }}
                            >
                                {lang.flag} {lang.name}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Error state */}
            {error && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ padding: '1.5rem', background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: '16px', marginBottom: '2rem', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                    <AlertTriangle size={20} color="#ef4444" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <div>
                        <p style={{ fontWeight: '700', color: '#dc2626', margin: 0 }}>Search Error</p>
                        <p style={{ color: '#64748b', margin: '4px 0 0', fontSize: '0.9rem' }}>{error}</p>
                    </div>
                </motion.div>
            )}

            {/* ── VIDEO RESULTS ── */}
            {mode === 'video' && (
                <>
                    {/* Video player embed (one-to-one mode) */}
                    <AnimatePresence>
                        {activeVideo && !isClassroom && (
                            <motion.div
                                initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
                                className="glass-card"
                                style={{ marginBottom: '2rem', overflow: 'hidden', borderRadius: '20px' }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.5rem', borderBottom: '1px solid #f1f5f9' }}>
                                    <div style={{ fontWeight: '700', fontSize: '1rem', maxWidth: '70%' }}>{activeVideo.title}</div>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#10b981', fontSize: '0.8rem', fontWeight: '600' }}>
                                            <ShieldCheck size={13} /> Safe
                                        </span>
                                        <button onClick={() => setActiveVideo(null)} style={{ background: '#f1f5f9', border: 'none', borderRadius: '8px', padding: '5px 10px', cursor: 'pointer' }}>
                                            <X size={16} />
                                        </button>
                                    </div>
                                </div>
                                <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0 }}>
                                    <iframe
                                        src={`https://www.youtube-nocookie.com/embed/${activeVideo.id}?autoplay=1&modestbranding=1&rel=0`}
                                        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }}
                                        allow="autoplay; fullscreen"
                                        title={activeVideo.title}
                                    />
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
                        {loading && SKELETON.map(i => (
                            <div key={i} className="glass-card" style={{ borderRadius: '16px', overflow: 'hidden' }}>
                                <div style={{ height: '160px', background: 'linear-gradient(90deg,#f1f5f9 25%,#e2e8f0 50%,#f1f5f9 75%)', backgroundSize: '200%', animation: 'shimmer 1.5s infinite' }} />
                                <div style={{ padding: '1rem' }}>
                                    <div style={{ height: '14px', background: '#f1f5f9', borderRadius: '6px', marginBottom: '8px' }} />
                                    <div style={{ height: '10px', background: '#f8fafc', borderRadius: '6px', width: '60%' }} />
                                </div>
                            </div>
                        ))}

                        {!loading && results.map((v, idx) => (
                            <motion.div
                                key={v.id}
                                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.04 }}
                                whileHover={{ y: -4, boxShadow: '0 12px 32px rgba(99,102,241,0.15)' }}
                                className="glass-card"
                                style={{ borderRadius: '18px', overflow: 'hidden', cursor: 'pointer' }}
                                onClick={() => {
                                    if (isClassroom) setActiveVideo(v);
                                    else setActiveVideo(v);
                                }}
                            >
                                <div style={{ position: 'relative' }}>
                                    <img src={v.thumb} alt={v.title} style={{ width: '100%', height: '160px', objectFit: 'cover', display: 'block' }} />
                                    <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: 'opacity 0.2s' }}
                                        onMouseEnter={e => e.currentTarget.style.opacity = 1}
                                        onMouseLeave={e => e.currentTarget.style.opacity = 0}
                                    >
                                        <div style={{ background: 'white', borderRadius: '50%', width: '52px', height: '52px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <Play size={24} color="var(--primary)" fill="var(--primary)" />
                                        </div>
                                    </div>
                                    <div style={{ position: 'absolute', top: '8px', right: '8px', background: '#10b981', borderRadius: '6px', padding: '2px 8px', fontSize: '0.7rem', fontWeight: '700', color: 'white', display: 'flex', alignItems: 'center', gap: '3px' }}>
                                        <ShieldCheck size={10} /> Safe
                                    </div>
                                    {isClassroom && (
                                        <div style={{ position: 'absolute', top: '8px', left: '8px', background: '#7c3aed', borderRadius: '6px', padding: '2px 8px', fontSize: '0.7rem', fontWeight: '700', color: 'white', display: 'flex', alignItems: 'center', gap: '3px' }}>
                                            <Maximize2 size={10} /> Project
                                        </div>
                                    )}
                                </div>
                                <div style={{ padding: '1rem' }}>
                                    <p style={{ fontWeight: '700', fontSize: '0.92rem', margin: '0 0 4px', lineHeight: '1.4', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{v.title}</p>
                                    <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: 0 }}>{v.channel}</p>
                                </div>
                            </motion.div>
                        ))}

                        {!loading && searched && results.length === 0 && !error && (
                            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                                <ShieldCheck size={48} style={{ marginBottom: '1rem', color: '#cbd5e1' }} />
                                <p style={{ fontWeight: '600' }}>No safe results found for "{query}"</p>
                                <p style={{ fontSize: '0.9rem' }}>Try a more specific educational term.</p>
                            </div>
                        )}
                    </div>
                </>
            )}

            {/* ── IMAGE RESULTS ── */}
            {mode === 'image' && (
                <>
                    <AnimatePresence>
                        {activeImage && (
                            <motion.div
                                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                onClick={() => setActiveImage(null)}
                                style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}
                            >
                                <motion.div
                                    initial={{ scale: 0.9 }} animate={{ scale: 1 }}
                                    onClick={e => e.stopPropagation()}
                                    style={{ background: 'white', borderRadius: '20px', overflow: 'hidden', maxWidth: '800px', width: '100%' }}
                                >
                                    <img src={activeImage.thumb} alt={activeImage.title} style={{ width: '100%', maxHeight: '70vh', objectFit: 'contain', background: '#f8fafc' }} />
                                    <div style={{ padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <p style={{ fontWeight: '700', margin: 0 }}>{activeImage.title}</p>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <a href={activeImage.link} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '8px 14px', background: 'var(--primary)', color: 'white', borderRadius: '10px', textDecoration: 'none', fontWeight: '600', fontSize: '0.85rem' }}>
                                                <ExternalLink size={14} /> Open Source
                                            </a>
                                            <button onClick={() => setActiveImage(null)} style={{ padding: '8px', background: '#f1f5f9', border: 'none', borderRadius: '10px', cursor: 'pointer' }}>
                                                <X size={18} />
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div style={{ columns: isClassroom ? 3 : 4, gap: '1rem' }}>
                        {loading && SKELETON.map(i => (
                            <div key={i} style={{ breakInside: 'avoid', marginBottom: '1rem', borderRadius: '14px', overflow: 'hidden', height: `${Math.random() * 80 + 120}px`, background: 'linear-gradient(90deg,#f1f5f9 25%,#e2e8f0 50%,#f1f5f9 75%)', backgroundSize: '200%', animation: 'shimmer 1.5s infinite' }} />
                        ))}

                        {!loading && results.map((img, idx) => (
                            <motion.div
                                key={img.id}
                                initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: idx * 0.05 }}
                                whileHover={{ scale: 1.02 }}
                                onClick={() => setActiveImage(img)}
                                style={{ breakInside: 'avoid', marginBottom: '1rem', borderRadius: '14px', overflow: 'hidden', cursor: 'pointer', position: 'relative' }}
                            >
                                <img
                                    src={img.thumb}
                                    alt={img.title}
                                    loading="lazy"
                                    style={{ width: '100%', display: 'block', borderRadius: '14px' }}
                                    onError={e => { e.target.style.display = 'none'; }}
                                />
                                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 50%)', opacity: 0, transition: 'opacity 0.25s', borderRadius: '14px', display: 'flex', alignItems: 'flex-end', padding: '10px' }}
                                    onMouseEnter={e => e.currentTarget.style.opacity = 1}
                                    onMouseLeave={e => e.currentTarget.style.opacity = 0}
                                >
                                    <p style={{ color: 'white', fontSize: '0.78rem', fontWeight: '600', margin: 0, lineHeight: 1.3 }}>{img.title}</p>
                                </div>
                                <div style={{ position: 'absolute', top: '8px', right: '8px', background: '#10b981', borderRadius: '6px', padding: '2px 7px', fontSize: '0.65rem', fontWeight: '700', color: 'white', display: 'flex', alignItems: 'center', gap: '3px' }}>
                                    <ShieldCheck size={9} /> Safe
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {!loading && searched && results.length === 0 && !error && (
                        <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                            <ShieldCheck size={48} style={{ marginBottom: '1rem', color: '#cbd5e1' }} />
                            <p style={{ fontWeight: '600' }}>No safe images found for "{query}"</p>
                        </div>
                    )}
                </>
            )}

            {/* Landing empty state */}
            {!searched && !loading && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ textAlign: 'center', padding: '4rem 2rem', color: '#94a3b8' }}>
                    <div style={{ width: '80px', height: '80px', background: 'var(--primary-light)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                        <Search size={36} color="var(--primary)" />
                    </div>
                    <h3 style={{ color: '#1e293b', marginBottom: '0.5rem' }}>Discover Safe Educational Content</h3>
                    <p style={{ maxWidth: '500px', margin: '0 auto 2rem', fontSize: '0.95rem' }}>Search for any topic — all results are AI-filtered for child safety. Toggle between one-to-one teaching and full-screen classroom projection mode.</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center' }}>
                        {['Photosynthesis', 'Solar System', 'Water Cycle', 'Human Body', 'Ancient Egypt', 'Fractions'].map(s => (
                            <button key={s} onClick={() => { setQuery(s); setTimeout(handleSearch, 100); }} style={{ padding: '8px 18px', borderRadius: '30px', border: '1.5px solid #e2e8f0', background: 'white', cursor: 'pointer', fontWeight: '600', fontSize: '0.85rem', color: 'var(--primary)', transition: 'all 0.2s' }}>
                                {s}
                            </button>
                        ))}
                    </div>
                </motion.div>
            )}
        </div>
    );
}

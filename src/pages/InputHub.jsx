import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    Upload, File, CheckCircle, AlertCircle, Loader2, Save,
    Sparkles, Brain, Settings, BookOpen, Layers, Target,
    ClipboardCheck, Search, ChevronRight, Download
} from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { extractLessonIntelligence } from '../services/aiService';

const InputHub = () => {
    const navigate = useNavigate();
    const [selectedClass, setSelectedClass] = useState('');
    const [subject, setSubject] = useState('');
    const [manualContent, setManualContent] = useState('');
    const [files, setFiles] = useState({ syllabus: [], lesson: [] });
    const [analyzing, setAnalyzing] = useState(false);
    const [result, setResult] = useState(null);
    const [activeTab, setActiveTab] = useState('human'); // human, storage
    const [savedLessons, setSavedLessons] = useLocalStorage('sahayak_lessons', []);

    const handleFileUpload = (e, type) => {
        const uploadedFiles = Array.from(e.target.files);
        setFiles(prev => ({ ...prev, [type]: [...prev[type], ...uploadedFiles] }));
    };

    const handleAnalyze = async () => {
        if (!selectedClass || !subject) {
            alert("Please select class and subject");
            return;
        }

        const syllabusNames = files.syllabus.map(f => f.name).join(', ');
        const lessonNames = files.lesson.map(f => f.name).join(', ');
        const contentToAnalyze = manualContent || `Analyzing materials for ${subject} Class ${selectedClass}. Syllabus: ${syllabusNames}. Lesson File: ${lessonNames}`;

        setAnalyzing(true);
        try {
            const extraction = await extractLessonIntelligence(subject, selectedClass, contentToAnalyze);
            setResult(extraction);
        } catch (error) {
            console.error("Analysis failed:", error);
            alert("AI extraction failed. Try pasting lesson text directly in the manual box.");
        }
        setAnalyzing(false);
    };

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', paddingBottom: '4rem' }}>
            <header style={{ marginBottom: '2.5rem', textAlign: 'center' }}>
                <h1 className="text-gradient" style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>Input Hub</h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem' }}>The brain of Sahayak: Multi-channel intake for teacher intelligence</p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: '400px 1fr', gap: '2rem' }}>
                {/* CONFIGURATION SIDEBAR */}
                <aside style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div className="glass-card" style={{ padding: '2rem' }}>
                        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Settings size={20} /> Teacher Flow
                        </h3>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.8rem', fontSize: '0.9rem', fontWeight: '700' }}>Select Class</label>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '8px' }}>
                                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(c => (
                                    <button
                                        key={c}
                                        onClick={() => setSelectedClass(c)}
                                        style={{
                                            padding: '10px',
                                            borderRadius: '8px',
                                            border: '1px solid #e2e8f0',
                                            background: selectedClass === c ? 'var(--primary)' : 'white',
                                            color: selectedClass === c ? 'white' : 'inherit',
                                            cursor: 'pointer',
                                            fontWeight: 'bold',
                                            transition: 'all 0.2s'
                                        }}
                                    >
                                        {c}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.8rem', fontSize: '0.9rem', fontWeight: '700' }}>Type Subject</label>
                            <input
                                type="text"
                                placeholder="e.g. Science, Mathematics"
                                value={subject}
                                onChange={(e) => setSubject(e.target.value)}
                                style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', outline: 'none' }}
                            />
                        </div>

                        <div style={{ marginBottom: '1.5rem', padding: '15px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '1rem', fontSize: '0.9rem', fontWeight: '700' }}>
                                <Layers size={16} /> Upload Materials
                            </label>

                            <div style={{ display: 'grid', gap: '10px' }}>
                                <button
                                    onClick={() => document.getElementById('syllabusInput').click()}
                                    style={{ padding: '10px', background: 'white', border: '1.5px dashed #cbd5e1', borderRadius: '10px', fontSize: '0.85rem', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '10px' }}
                                >
                                    <Upload size={14} /> 1. Syllabus (PDF/DOC)
                                    {files.syllabus.length > 0 && <CheckCircle size={14} color="#10b981" style={{ marginLeft: 'auto' }} />}
                                </button>
                                <input id="syllabusInput" type="file" hidden onChange={(e) => handleFileUpload(e, 'syllabus')} />

                                <button
                                    onClick={() => document.getElementById('lessonInput').click()}
                                    style={{ padding: '10px', background: 'white', border: '1.5px dashed #cbd5e1', borderRadius: '10px', fontSize: '0.85rem', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '10px' }}
                                >
                                    <File size={14} /> 2. Lesson File
                                    {files.lesson.length > 0 && <CheckCircle size={14} color="#10b981" style={{ marginLeft: 'auto' }} />}
                                </button>
                                <input id="lessonInput" type="file" hidden onChange={(e) => handleFileUpload(e, 'lesson')} />
                            </div>
                        </div>

                        <div style={{ marginBottom: '2rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.8rem', fontSize: '0.9rem', fontWeight: '700' }}>Or Paste Content</label>
                            <textarea
                                placeholder="Paste lesson text or syllabus details here..."
                                value={manualContent}
                                onChange={(e) => setManualContent(e.target.value)}
                                style={{ width: '100%', height: '100px', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', outline: 'none', resize: 'none', fontSize: '0.85rem' }}
                            />
                        </div>

                        <button
                            className="btn btn-primary"
                            style={{ width: '100%', padding: '15px', borderRadius: '12px', fontSize: '1rem', fontWeight: '800' }}
                            onClick={handleAnalyze}
                            disabled={analyzing}
                        >
                            {analyzing ? <><Loader2 size={18} className="spin" /> Backend AI Processing...</> : <><Brain size={18} /> Start Processing</>}
                        </button>
                    </div>

                    {(files.syllabus.length > 0 || files.lesson.length > 0) && (
                        <div className="glass-card" style={{ padding: '1rem' }}>
                            <p style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Active Intake</p>
                            {[...files.syllabus, ...files.lesson].map((f, i) => (
                                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.8rem', padding: '6px', marginBottom: '2px' }}>
                                    <File size={12} color="var(--primary)" /> <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.name}</span>
                                </div>
                            ))}
                        </div>
                    )}
                    {savedLessons.length > 0 && (
                        <div className="glass-card" style={{ padding: '1.2rem', marginTop: '1.5rem', background: 'rgba(255,255,255,0.4)', border: '1px solid rgba(226, 232, 240, 0.6)' }}>
                            <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1rem', fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                <ClipboardCheck size={14} /> Recent Intelligence
                            </h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                {savedLessons.slice(-3).reverse().map(lesson => (
                                    <motion.div
                                        whileHover={{ x: 3 }}
                                        key={lesson.id}
                                        onClick={() => setResult(lesson.data)}
                                        style={{ padding: '10px', background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', cursor: 'pointer', fontSize: '0.75rem', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}
                                    >
                                        <div style={{ fontWeight: 'bold', color: '#1e293b' }}>{lesson.data.lesson_title || lesson.subject}</div>
                                        <div style={{ color: '#94a3b8', fontSize: '0.65rem', marginTop: '2px' }}>Class {lesson.class} • {new Date(lesson.date).toLocaleDateString()}</div>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    )}
                </aside>

                {/* RESULTS MAIN PANEL */}
                <main>
                    {analyzing ? (
                        <div className="glass-card" style={{ padding: '4rem', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
                            <motion.div animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }} transition={{ repeat: Infinity, duration: 2 }}>
                                <Brain size={80} color="var(--primary)" />
                            </motion.div>
                            <h2 style={{ marginTop: '2rem', fontSize: '2rem' }}>AI performs extraction...</h2>
                            <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1.5rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                                    <Search size={16} /> Syllabus Parsing
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                                    <Layers size={16} /> Structure Extraction
                                </div>
                            </div>
                            <div style={{ width: '300px', height: '6px', background: '#e2e8f0', borderRadius: '3px', marginTop: '2rem', overflow: 'hidden' }}>
                                <motion.div style={{ height: '100%', background: 'var(--primary)' }} animate={{ width: ['0%', '100%'] }} transition={{ duration: 3, repeat: Infinity }} />
                            </div>
                        </div>
                    ) : result ? (
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                            {/* AI OUTPUT DISPLAY */}
                            <div className="glass-card" style={{ padding: '2.5rem', borderTop: '8px solid var(--primary)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
                                    <div>
                                        <h2 style={{ fontSize: '2.2rem', marginBottom: '0.5rem' }}>{result.lesson_title}</h2>
                                        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Engine Results for Class {selectedClass} • {subject}</p>
                                    </div>
                                    <div style={{ background: '#f0fdf4', color: '#16a34a', padding: '10px 20px', borderRadius: '30px', fontWeight: 'bold', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <CheckCircle size={18} /> Structure extracted successfully
                                    </div>
                                </div>

                                <div style={{ display: 'flex', gap: '10px', marginBottom: '2rem', borderBottom: '1px solid #f1f5f9' }}>
                                    <button
                                        onClick={() => setActiveTab('human')}
                                        style={{ padding: '10px 20px', background: activeTab === 'human' ? 'var(--primary-light)' : 'transparent', border: 'none', borderBottom: activeTab === 'human' ? '2px solid var(--primary)' : 'none', color: activeTab === 'human' ? 'var(--primary)' : '#64748b', cursor: 'pointer', fontWeight: 'bold' }}
                                    >
                                        Human Readable
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('storage')}
                                        style={{ padding: '10px 20px', background: activeTab === 'storage' ? 'var(--primary-light)' : 'transparent', border: 'none', borderBottom: activeTab === 'storage' ? '2px solid var(--primary)' : 'none', color: activeTab === 'storage' ? 'var(--primary)' : '#64748b', cursor: 'pointer', fontWeight: 'bold' }}
                                    >
                                        Storage Schema (JSON)
                                    </button>
                                </div>

                                {activeTab === 'human' ? (
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2.5rem' }}>
                                        {/* Column 1: Syllabus Parsing */}
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                                            <section style={{ padding: '1.5rem', background: '#f8fafc', borderRadius: '15px', border: '1px solid #e2e8f0', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)' }}>
                                                <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#334155', marginBottom: '1.2rem', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                                                    <Search size={18} /> 🔎 1. Syllabus Parsing
                                                </h3>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                                    <div>
                                                        <p style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#64748b', marginBottom: '5px' }}>Chapter segmentation</p>
                                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                                            {result.syllabus_analysis.chapters.map((ch, i) => <motion.span whileHover={{ y: -2 }} key={i} style={{ padding: '4px 10px', background: 'white', border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '0.8rem', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>{ch}</motion.span>)}
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <p style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#64748b', marginBottom: '5px' }}>Topic breakdown</p>
                                                        <ul style={{ paddingLeft: '1.2rem', fontSize: '0.85rem', color: '#475569' }}>
                                                            {result.syllabus_analysis.topic_breakdown.map((t, i) => <li key={i}>{t}</li>)}
                                                        </ul>
                                                    </div>
                                                    <div>
                                                        <p style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#64748b', marginBottom: '5px' }}>Skill mapping</p>
                                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                                            {result.syllabus_analysis.skill_mapping.map((s, i) => <span key={i} style={{ padding: '4px 10px', background: 'var(--primary-light)', color: 'var(--primary)', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 'bold' }}>{s}</span>)}
                                                        </div>
                                                    </div>
                                                </div>
                                            </section>

                                            <section>
                                                <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)', marginBottom: '1rem', fontSize: '1.1rem' }}>
                                                    <Target size={20} /> Learning Objectives
                                                </h3>
                                                <ul style={{ paddingLeft: '1.2rem', color: '#475569', fontSize: '0.95rem' }}>
                                                    {result.objectives.map((obj, i) => <li key={i} style={{ marginBottom: '6px' }}>{obj}</li>)}
                                                </ul>
                                            </section>

                                            <section>
                                                <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#059669', marginBottom: '1rem', fontSize: '1.1rem' }}>
                                                    <Sparkles size={20} /> Key Examples
                                                </h3>
                                                <div style={{ display: 'grid', gap: '8px' }}>
                                                    {result.examples.map((ex, i) => (
                                                        <motion.div whileHover={{ x: 5 }} key={i} style={{ padding: '10px 15px', background: '#f0fdf4', borderRadius: '10px', fontSize: '0.9rem', color: '#166534', borderLeft: '3px solid #10b981' }}>
                                                            {ex}
                                                        </motion.div>
                                                    ))}
                                                </div>
                                            </section>
                                        </div>

                                        {/* Column 2: Lesson Structure Extraction */}
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                                            <section style={{ padding: '1.5rem', background: '#fffbeb', borderRadius: '15px', border: '1px solid #fef3c7', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)' }}>
                                                <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#92400e', marginBottom: '1.2rem', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                                                    <Layers size={18} /> 📑 2. Lesson Structure Extraction
                                                </h3>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                                    <div>
                                                        <p style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#b45309', marginBottom: '5px' }}>Theory Concepts / Key explanations</p>
                                                        <div style={{ fontSize: '0.9rem', color: '#92400e', lineHeight: '1.6' }}>
                                                            {result.theory.concepts.map((c, i) => <span key={i} style={{ borderBottom: '1px dashed #d97706', marginRight: '8px' }}>{c}</span>)}
                                                            <div style={{ marginTop: '10px' }}>{result.theory.explanations[0]}</div>
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <p style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#b45309', marginBottom: '5px' }}>Definitions</p>
                                                        {result.theory.definitions.map((d, i) => (
                                                            <p key={i} style={{ fontSize: '0.85rem', marginBottom: '4px' }}>• {d}</p>
                                                        ))}
                                                    </div>
                                                </div>
                                            </section>

                                            <section>
                                                <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#7c3aed', marginBottom: '1rem', fontSize: '1.1rem' }}>
                                                    <ClipboardCheck size={20} /> Activities & Grammar
                                                </h3>
                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                                                    <div style={{ padding: '10px', background: '#f5f3ff', borderRadius: '8px' }}>
                                                        <p style={{ fontSize: '0.7rem', fontWeight: 'bold', color: '#7c3aed', marginBottom: '4px' }}>Reading / Discussion</p>
                                                        <ul style={{ paddingLeft: '1rem', fontSize: '0.8rem', color: '#6d28d9' }}>
                                                            {result.activities.discussion.slice(0, 2).map((d, i) => <li key={i}>{d}</li>)}
                                                        </ul>
                                                    </div>
                                                    <div style={{ padding: '10px', background: '#f5f3ff', borderRadius: '8px' }}>
                                                        <p style={{ fontSize: '0.7rem', fontWeight: 'bold', color: '#7c3aed', marginBottom: '4px' }}>Writing / Practice</p>
                                                        <ul style={{ paddingLeft: '1rem', fontSize: '0.8rem', color: '#6d28d9' }}>
                                                            {result.activities.practice.slice(0, 2).map((p, i) => <li key={i}>{p}</li>)}
                                                        </ul>
                                                    </div>
                                                </div>
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                                    {result.grammar.map((g, i) => <span key={i} style={{ padding: '4px 10px', background: '#ede9fe', color: '#7c3aed', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold' }}>{g}</span>)}
                                                </div>
                                            </section>

                                            <section>
                                                <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#e11d48', marginBottom: '1rem', fontSize: '1.1rem' }}>
                                                    <BookOpen size={20} /> Exercises & Summary
                                                </h3>
                                                <div style={{ fontSize: '0.85rem', color: '#9f1239', padding: '12px', background: '#fff1f2', borderRadius: '12px', marginBottom: '10px' }}>
                                                    {result.exercises.slice(0, 3).map((ex, i) => <p key={i} style={{ marginBottom: '4px' }}>{i + 1}. {ex}</p>)}
                                                </div>
                                                <p style={{ fontSize: '0.9rem', fontStyle: 'italic', color: '#64748b' }}>{result.summary}</p>
                                            </section>
                                        </div>
                                    </div>
                                ) : (
                                    <div style={{ background: '#0f172a', padding: '2rem', borderRadius: '20px', border: '1px solid #334155', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                            <span style={{ color: '#94a3b8', fontSize: '0.8rem', fontFamily: 'monospace' }}>lesson_structure_v1.json</span>
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ff5f56' }}></div>
                                                <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ffbd2e' }}></div>
                                                <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#27c93f' }}></div>
                                            </div>
                                        </div>
                                        <pre style={{ color: '#38bdf8', fontSize: '0.9rem', margin: 0, fontFamily: 'monospace', lineHeight: '1.5', overflowX: 'auto' }}>
                                            {JSON.stringify(result, null, 4)}
                                        </pre>
                                    </div>
                                )}
                                <div style={{ marginTop: '2.5rem', paddingTop: '2rem', borderTop: '1px solid #f1f5f9', display: 'flex', gap: '1rem' }}>
                                    <button
                                        className="btn btn-primary"
                                        style={{ flex: 1, padding: '1.2rem', fontSize: '1.1rem', borderRadius: '12px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none', fontWeight: '800' }}
                                        onClick={() => {
                                            const newLesson = { id: Date.now(), class: selectedClass, subject, data: result, date: new Date().toISOString() };
                                            setSavedLessons([...savedLessons, newLesson]);
                                            localStorage.setItem('current_sahayak_lesson', JSON.stringify(newLesson));
                                            setTimeout(() => navigate('/worksheets'), 500);
                                        }}
                                    >
                                        🚀 Deploy Intelligence to Worksheet Module
                                    </button>
                                    <button
                                        className="btn"
                                        style={{ padding: '1.2rem', borderRadius: '12px', background: 'white', border: '1.5px solid #e2e8f0', color: '#64748b', fontWeight: '600' }}
                                        onClick={() => {
                                            const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
                                            const url = URL.createObjectURL(blob);
                                            const a = document.createElement('a');
                                            a.href = url;
                                            a.download = `${subject}_${selectedClass}_intelligence.json`;
                                            a.click();
                                        }}
                                    >
                                        <Download size={20} />
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    ) : (
                        <div className="glass-card" style={{ padding: '5rem', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: '3px dashed #e2e8f0', background: 'transparent' }}>
                            <div style={{ padding: '30px', background: '#f1f5f9', borderRadius: '50%', marginBottom: '2rem' }}>
                                <Brain size={60} color="#94a3b8" />
                            </div>
                            <h2 style={{ color: '#94a3b8', fontSize: '1.8rem' }}>Input Hub Awaiting Material</h2>
                            <p style={{ color: '#cbd5e1', marginTop: '1rem', textAlign: 'center', maxWidth: '450px' }}>
                                Select class, subject, and upload your syllabus or lesson files. The AI will parse them into structured pedagogical data.
                            </p>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default InputHub;

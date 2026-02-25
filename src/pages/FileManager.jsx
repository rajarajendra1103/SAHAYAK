import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    Folder,
    FileText,
    BookOpen,
    Search,
    BarChart2,
    Trash2,
    Eye,
    Download,
    Filter
} from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

const FileManager = () => {
    const [lessons, setLessons] = useLocalStorage('sahayak_lessons', []);
    const [worksheets, setWorksheets] = useLocalStorage('sahayak_worksheets', []);
    const [stories, setStories] = useLocalStorage('sahayak_stories', []);
    const [tests, setTests] = useLocalStorage('sahayak_tests', []);

    const [activeTab, setActiveTab] = useState('all');
    const [previewItem, setPreviewItem] = useState(null);

    const allItems = [
        ...lessons.map(l => ({ ...l, type: 'Lesson', icon: Folder, color: '#e0f2fe' })),
        ...worksheets.map(w => ({ ...w, type: 'Worksheet', icon: FileText, color: '#fdf2f8' })),
        ...stories.map(s => ({ ...s, type: 'Story', icon: BookOpen, color: '#f5f3ff' })),
        ...tests.map(t => ({ ...t, type: 'Test', icon: BarChart2, color: '#f0f9ff' })),
    ].sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));

    const handleDelete = (item) => {
        if (!window.confirm(`Delete this ${item.type}?`)) return;

        switch (item.type) {
            case 'Lesson': setLessons(lessons.filter(l => l.id !== item.id)); break;
            case 'Worksheet': setWorksheets(worksheets.filter(w => w.id !== item.id)); break;
            case 'Story': setStories(stories.filter(s => s.id !== item.id)); break;
            case 'Test': setTests(tests.filter(t => t.id !== item.id)); break;
            default: break;
        }
    };

    const handleDownload = (item) => {
        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();
        const margin = 20;

        // Branding / Header Helper
        const addHeader = (title) => {
            doc.setFillColor(99, 102, 241);
            doc.rect(0, 0, pageWidth, 25, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(20);
            doc.setFont('helvetica', 'bold');
            doc.text(title, pageWidth / 2, 17, { align: 'center' });
            doc.setTextColor(30, 41, 59);
        };

        if (item.type === 'Worksheet') {
            addHeader('Sahayak AI Worksheet');
            doc.setFontSize(14);
            doc.text(`${item.subject || 'Syllabus'} Worksheet`, margin, 40);
            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');
            doc.text(`Topic: ${item.topic || 'General'} | Date: ${new Date(item.date).toLocaleDateString()}`, margin, 48);

            let yPos = 60;
            (item.data || []).forEach((q, idx) => {
                if (yPos > 270) { doc.addPage(); yPos = 20; }
                doc.setFont('helvetica', 'bold');
                doc.text(`${idx + 1}. ${q.question}`, margin, yPos, { maxWidth: pageWidth - 40 });
                yPos += doc.splitTextToSize(q.question, pageWidth - 40).length * 7;

                if (q.type === 'MCQ' && q.options) {
                    doc.setFont('helvetica', 'normal');
                    q.options.forEach((opt, i) => {
                        doc.text(`${String.fromCharCode(65 + i)}) ${opt}`, margin + 10, yPos);
                        yPos += 7;
                    });
                }
                yPos += 5;
            });
            doc.save(`Worksheet_${item.title || 'Export'}.pdf`);

        } else if (item.type === 'Story') {
            addHeader('Sahayak Creative Studio');
            doc.setFontSize(16);
            doc.setFont('helvetica', 'bold');
            doc.text(item.title || 'Creative Piece', pageWidth / 2, 40, { align: 'center' });

            doc.setFontSize(11);
            doc.setFont('helvetica', 'normal');
            const contentLines = doc.splitTextToSize(item.content || '', pageWidth - 40);
            doc.text(contentLines, margin, 55);
            doc.save(`Story_${item.title || 'Export'}.pdf`);

        } else if (item.type === 'Lesson') {
            addHeader('Lesson Intelligence Report');
            const data = item.data || {};
            doc.setFontSize(14);
            doc.setFont('helvetica', 'bold');
            doc.text(data.lesson_title || item.subject, margin, 40);

            let yPos = 50;
            const sections = [
                { title: 'Learning Objectives', content: data.objectives },
                { title: 'Theory & Concepts', content: data.theory ? Object.values(data.theory).join('\n\n') : '' },
                { title: 'Examples', content: data.examples ? data.examples.map(e => `• ${e}`).join('\n') : '' },
                { title: 'Summary', content: data.summary }
            ];

            sections.forEach(sec => {
                if (yPos > 250) { doc.addPage(); yPos = 20; }
                doc.setFont('helvetica', 'bold');
                doc.setFontSize(12);
                doc.text(sec.title, margin, yPos);
                yPos += 7;
                doc.setFont('helvetica', 'normal');
                doc.setFontSize(10);
                const lines = doc.splitTextToSize(sec.content || 'N/A', pageWidth - 40);
                doc.text(lines, margin, yPos);
                yPos += (lines.length * 5) + 10;
            });
            doc.save(`Lesson_Plan_${item.subject}.pdf`);
        } else {
            // Fallback for tests or unknown
            const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(item, null, 2));
            const dl = document.createElement('a');
            dl.setAttribute("href", dataStr);
            dl.setAttribute("download", `${item.type}_Export.json`);
            dl.click();
        }
    };

    const filteredItems = activeTab === 'all' ? allItems : allItems.filter(i => i.type.toLowerCase() === activeTab.toLowerCase());

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 className="text-gradient">File Manager</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Manage your saved lessons, worksheets, and resources</p>
                </div>
            </header>

            <div style={{ display: 'flex', gap: '10px', marginBottom: '2rem', overflowX: 'auto', paddingBottom: '10px' }}>
                {['All', 'Lesson', 'Worksheet', 'Story', 'Test'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab.toLowerCase())}
                        className={`btn ${activeTab === tab.toLowerCase() ? 'btn-primary' : ''}`}
                        style={{
                            background: activeTab === tab.toLowerCase() ? 'var(--primary)' : 'white',
                            color: activeTab === tab.toLowerCase() ? 'white' : 'var(--text-muted)',
                            whiteSpace: 'nowrap'
                        }}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {filteredItems.length > 0 ? filteredItems.map((item, idx) => (
                    <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="glass-card"
                        style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div style={{
                                width: '45px',
                                height: '45px',
                                borderRadius: '12px',
                                background: item.color,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <item.icon size={24} color="var(--primary)" />
                            </div>
                            <span style={{
                                fontSize: '0.7rem',
                                fontWeight: 'bold',
                                padding: '4px 10px',
                                borderRadius: '20px',
                                background: '#f1f5f9',
                                color: 'var(--text-muted)'
                            }}>
                                {item.type}
                            </span>
                        </div>

                        <div>
                            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.3rem' }}>
                                {item.title || item.subject || 'Untitled Resource'}
                            </h3>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                {item.topic || (item.class ? `Class ${item.class}` : '')}
                            </p>
                            <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '5px' }}>
                                {item.date ? new Date(item.date).toLocaleDateString() : 'No date'}
                            </p>
                        </div>

                        <div style={{ marginTop: 'auto', display: 'flex', gap: '10px' }}>
                            <button
                                className="btn"
                                style={{ flex: 1, padding: '8px', fontSize: '0.85rem', background: '#f1f5f9' }}
                                onClick={() => setPreviewItem(item)}
                            >
                                <Eye size={16} /> View
                            </button>
                            <button className="btn" style={{ padding: '8px', background: '#f1f5f9' }} onClick={() => handleDownload(item)}>
                                <Download size={16} />
                            </button>
                            <button
                                className="btn"
                                style={{ padding: '8px', background: '#fee2e2', color: '#ef4444' }}
                                onClick={() => handleDelete(item)}
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </motion.div>
                )) : (
                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '5rem 0' }}>
                        <Folder size={60} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                        <h3 style={{ color: '#94a3b8' }}>No items found in this category</h3>
                        <p style={{ color: '#cbd5e1' }}>Saved resources will appear here.</p>
                    </div>
                )}
            </div>

            {/* Preview Modal */}
            {previewItem && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(8px)',
                    zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    padding: '2rem'
                }} onClick={() => setPreviewItem(null)}>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        style={{
                            background: 'white', width: '100%', maxWidth: '800px',
                            maxHeight: '90vh', borderRadius: '32px', overflow: 'hidden',
                            display: 'flex', flexDirection: 'column',
                            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
                        }}
                        onClick={e => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div style={{
                            padding: '1.5rem 2rem', borderBottom: '1px solid #f1f5f9',
                            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                            background: '#f8fafc'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{
                                    padding: '8px', background: previewItem.color,
                                    borderRadius: '10px', color: 'var(--primary)'
                                }}>
                                    <previewItem.icon size={20} />
                                </div>
                                <div>
                                    <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '800' }}>
                                        {previewItem.title || previewItem.subject}
                                    </h2>
                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{previewItem.type} Preview</span>
                                </div>
                            </div>
                            <button
                                onClick={() => setPreviewItem(null)}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}
                            >
                                <Eye size={24} />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div style={{ padding: '2rem', overflowY: 'auto', flex: 1 }}>
                            {previewItem.type === 'Lesson' && previewItem.data && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                    <section>
                                        <h4 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>Objectives</h4>
                                        <p style={{ color: '#475569', lineHeight: 1.6 }}>{previewItem.data.objectives}</p>
                                    </section>
                                    <section>
                                        <h4 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>Core Theory</h4>
                                        <div style={{ color: '#475569', lineHeight: 1.6 }}>
                                            {previewItem.data.theory && Object.entries(previewItem.data.theory).map(([k, v]) => (
                                                <div key={k} style={{ marginBottom: '1rem' }}>
                                                    <strong>{k.replace(/_/g, ' ')}:</strong> {v}
                                                </div>
                                            ))}
                                        </div>
                                    </section>
                                    <section>
                                        <h4 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>Examples</h4>
                                        {previewItem.data.examples?.map((e, i) => (
                                            <div key={i} style={{ padding: '0.8rem', background: '#f8fafc', borderRadius: '12px', marginBottom: '0.5rem' }}>
                                                • {e}
                                            </div>
                                        ))}
                                    </section>
                                </div>
                            )}

                            {previewItem.type === 'Worksheet' && previewItem.data && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                    {previewItem.data.map((q, idx) => (
                                        <div key={idx} style={{ paddingBottom: '1.5rem', borderBottom: '1px solid #f1f5f9' }}>
                                            <p style={{ fontWeight: '700', marginBottom: '1rem' }}>{idx + 1}. {q.question}</p>
                                            {q.type === 'MCQ' && (
                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                                                    {q.options?.map((opt, i) => (
                                                        <div key={i} style={{ padding: '0.8rem', background: '#f8fafc', borderRadius: '8px', fontSize: '0.9rem' }}>
                                                            {String.fromCharCode(65 + i)}) {opt}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}

                            {previewItem.type === 'Story' && (
                                <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.8, color: '#334155', fontSize: '1.1rem' }}>
                                    {previewItem.content}
                                </div>
                            )}

                            {previewItem.type === 'Test' && (
                                <div style={{ textAlign: 'center', padding: '2rem' }}>
                                    <p style={{ color: '#64748b' }}>Test session data preview is currently formatted for individual student results.</p>
                                    <pre style={{ textAlign: 'left', background: '#f8fafc', padding: '1rem', borderRadius: '12px', fontSize: '0.8rem' }}>
                                        {JSON.stringify(previewItem, null, 2)}
                                    </pre>
                                </div>
                            )}
                        </div>

                        {/* Modal Footer */}
                        <div style={{ padding: '1.5rem 2rem', borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                            <button className="btn" onClick={() => setPreviewItem(null)}>Close</button>
                            <button className="btn btn-primary" onClick={() => handleDownload(previewItem)}>
                                <Download size={18} /> Download PDF
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default FileManager;

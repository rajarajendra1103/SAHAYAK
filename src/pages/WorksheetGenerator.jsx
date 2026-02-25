import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Download, Plus, FileText, Settings2, Save, Cpu, RefreshCw, AlertCircle } from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { generateWorksheetAI } from '../services/aiService';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

const WorksheetGenerator = () => {
    const [subject, setSubject] = useState('Science');
    const [topic, setTopic] = useState('Water Cycle');
    const [selectedClass, setSelectedClass] = useState('Class 5');
    const [difficulty, setDifficulty] = useState('Easy');
    const [generating, setGenerating] = useState(false);
    const [worksheet, setWorksheet] = useState(null);
    const [activeLesson, setActiveLesson] = useState(null);
    const [isMatched, setIsMatched] = useState(false);
    const [savedWorksheets, setSavedWorksheets] = useLocalStorage('sahayak_worksheets', []);

    useEffect(() => {
        const stored = localStorage.getItem('current_sahayak_lesson');
        if (stored) {
            const lesson = JSON.parse(stored);
            // Check if current manual inputs match the background lesson
            const matchClass = selectedClass.includes(lesson.class.toString());
            const matchSubject = subject.toLowerCase() === (lesson.subject || '').toLowerCase();
            const matchTopic = topic.toLowerCase().trim() === (lesson.data.lesson_title || '').toLowerCase().trim();

            if (matchClass && matchSubject && matchTopic) {
                setIsMatched(true);
                setActiveLesson(lesson);
            } else {
                setIsMatched(false);
                setActiveLesson(null);
            }
        }
    }, [subject, topic, selectedClass]);

    const handleSyncManual = () => {
        const stored = localStorage.getItem('current_sahayak_lesson');
        if (stored) {
            const lesson = JSON.parse(stored);
            setSubject(lesson.subject || 'Science');
            setTopic(lesson.data.lesson_title || '');
            setSelectedClass(`Class ${lesson.class}`);
            setActiveLesson(lesson);
            setIsMatched(true);
        }
    };

    const exportToPDF = () => {
        if (!worksheet) return;

        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();

        // Branding
        doc.setFillColor(99, 102, 241); // var(--primary) #6366f1
        doc.rect(0, 0, pageWidth, 25, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(22);
        doc.setFont('helvetica', 'bold');
        doc.text('Sahayak AI Worksheet', pageWidth / 2, 17, { align: 'center' });

        // Metadata
        doc.setTextColor(30, 41, 59);
        doc.setFontSize(14);
        doc.text(`${subject} Worksheet`, 20, 40);
        doc.setFontSize(11);
        doc.setFont('helvetica', 'normal');
        doc.text(`Topic: ${topic} | Difficulty: ${difficulty}`, 20, 48);
        doc.text(`Class: ${selectedClass}`, 20, 54);
        doc.text(`Date: ${new Date().toLocaleDateString()}`, pageWidth - 20, 40, { align: 'right' });
        doc.text('Name: __________________________', pageWidth - 20, 48, { align: 'right' });

        doc.setLineWidth(0.5);
        doc.setDrawColor(226, 232, 240);
        doc.line(20, 60, pageWidth - 20, 60);

        let yPos = 75;

        worksheet.forEach((q, idx) => {
            // Check for page break
            if (yPos > 260) {
                doc.addPage();
                yPos = 20;
            }

            doc.setFont('helvetica', 'bold');
            doc.setFontSize(12);
            doc.text(`${idx + 1}.`, 20, yPos);

            const questionLines = doc.splitTextToSize(q.question, pageWidth - 50);
            doc.text(questionLines, 30, yPos);

            yPos += (questionLines.length * 7);

            if (q.type === 'MCQ' && q.options) {
                doc.setFont('helvetica', 'normal');
                doc.setFontSize(10);
                q.options.forEach((opt, i) => {
                    const label = `${String.fromCharCode(65 + i)}) ${opt}`;
                    const xCoord = i % 2 === 0 ? 35 : pageWidth / 2 + 10;
                    doc.text(label, xCoord, yPos);
                    if (i % 2 !== 0 || i === q.options.length - 1) yPos += 8;
                });
                yPos += 5;
            } else if (q.type === 'ShortAnswer' || q.type === 'HOTS') {
                doc.setDrawColor(203, 213, 225);
                doc.line(30, yPos + 5, pageWidth - 20, yPos + 5);
                doc.line(30, yPos + 15, pageWidth - 20, yPos + 15);
                if (q.type === 'HOTS') doc.line(30, yPos + 25, pageWidth - 20, yPos + 25);
                yPos += q.type === 'HOTS' ? 35 : 25;
            } else if (q.type === 'FillInBlanks') {
                yPos += 12;
            } else {
                yPos += 10;
            }
        });

        // Footer
        const totalPages = doc.internal.getNumberOfPages();
        for (let i = 1; i <= totalPages; i++) {
            doc.setPage(i);
            doc.setFontSize(8);
            doc.setTextColor(148, 163, 184);
            doc.text(`Generated by Sahayak AI • Page ${i} of ${totalPages}`, pageWidth / 2, 285, { align: 'center' });
        }

        doc.save(`${subject}_${topic.replace(/\s+/g, '_')}_Worksheet.pdf`);
    };

    const handleGenerate = async () => {
        setGenerating(true);

        try {
            // Priority 1: Use active lesson intelligence if matched
            if (activeLesson && isMatched) {
                const aiQuestions = await generateWorksheetAI(activeLesson.data, difficulty);
                setWorksheet(aiQuestions);
                setGenerating(false);
                return;
            }

            // Priority 2: Generic AI generation based on topic name (Simulated here, but could call AI too)
            setTimeout(() => {
                setGenerating(false);
                setWorksheet([
                    { id: 1, type: 'MCQ', question: `Which of these is most related to ${topic}?`, options: ['Option A', 'Option B', 'Option C', 'Option D'], answer: 'Option A' },
                    { id: 2, type: 'FillInBlanks', question: 'The _____ is a key concept in this topic.', answer: 'Core' },
                    { id: 3, type: 'ShortAnswer', question: `Explain the importance of ${topic} in your own words.`, answer: '' },
                    { id: 4, type: 'HOTS', question: `How would the world be different without ${topic}?`, answer: '' }
                ]);
            }, 2000);
        } catch (error) {
            console.error("Worksheet Generation failed:", error);
            alert("AI generation failed. Please check your connection.");
            setGenerating(false);
        }
    };

    return (
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
            <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                    <h1 className="text-gradient">Worksheet Generator</h1>
                    <p style={{ color: 'var(--text-muted)' }}>AI-generated printable practice sheets</p>
                </div>
                {worksheet && (
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button
                            className="btn"
                            style={{ background: 'white' }}
                            onClick={() => {
                                const newSheet = {
                                    id: Date.now(),
                                    subject,
                                    topic,
                                    difficulty,
                                    data: worksheet,
                                    date: new Date().toISOString()
                                };
                                setSavedWorksheets([...savedWorksheets, newSheet]);
                                alert("Worksheet saved locally!");
                            }}
                        >
                            <Save size={18} /> Save
                        </button>
                        <button className="btn btn-primary" style={{ gap: '10px' }} onClick={exportToPDF}>
                            <Download size={18} /> Export as PDF
                        </button>
                    </div>
                )}
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '2rem' }}>
                <aside className="glass-card" style={{ padding: '1.5rem', alignSelf: 'start' }}>
                    {isMatched ? (
                        <div style={{ marginBottom: '1.5rem', padding: '12px', background: 'var(--primary-light)', borderRadius: '12px', border: '1px solid var(--primary)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px', color: 'var(--primary)' }}>
                                <Cpu size={16} /> <span style={{ fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase' }}>Intelligence Linked</span>
                            </div>
                            <p style={{ fontSize: '0.81rem', fontWeight: '600', color: '#1e293b' }}>Context Match Found!</p>
                            <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>AI will use your uploaded lesson data for better accuracy.</p>
                        </div>
                    ) : (
                        <div style={{ marginBottom: '1.2rem', padding: '12px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: '#64748b' }}>
                                <Cpu size={14} /> <span style={{ fontSize: '0.65rem', fontWeight: 'bold', textTransform: 'uppercase' }}>Core Engine Link</span>
                            </div>
                            <button onClick={handleSyncManual} className="btn" style={{ width: '100%', fontSize: '0.7rem', padding: '6px', background: 'white', border: '1px dashed #cbd5e1', gap: '5px' }}>
                                <RefreshCw size={12} /> Sync with Active Lesson
                            </button>
                        </div>
                    )}

                    <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1rem' }}>
                        <Settings2 size={18} /> Configuration
                    </h3>

                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', marginBottom: '0.4rem', color: '#64748b' }}>Class</label>
                        <select
                            value={selectedClass}
                            onChange={e => setSelectedClass(e.target.value)}
                            style={{ width: '100%', padding: '9px', borderRadius: '8px', border: '1.5px solid #e2e8f0', outline: 'none' }}
                        >
                            {[...Array(12)].map((_, i) => (
                                <option key={i + 1} value={`Class ${i + 1}`}>Class {i + 1}</option>
                            ))}
                        </select>
                    </div>

                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', marginBottom: '0.4rem', color: '#64748b' }}>Subject</label>
                        <input value={subject} onChange={e => setSubject(e.target.value)} placeholder="e.g. Science" style={{ width: '100%', boxSizing: 'border-box', padding: '9px', borderRadius: '8px', border: '1.5px solid #e2e8f0', outline: 'none' }} />
                    </div>

                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', marginBottom: '0.4rem', color: '#64748b' }}>Topic</label>
                        <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="e.g. Water Cycle" style={{ width: '100%', boxSizing: 'border-box', padding: '9px', borderRadius: '8px', border: '1.5px solid #e2e8f0', outline: 'none' }} />
                    </div>

                    <div style={{ marginBottom: '1.2rem' }}>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', marginBottom: '0.4rem', color: '#64748b' }}>Difficulty</label>
                        <select value={difficulty} onChange={e => setDifficulty(e.target.value)} style={{ width: '100%', padding: '9px', borderRadius: '8px', border: '1.5px solid #e2e8f0', outline: 'none' }}>
                            <option>Easy</option>
                            <option>Medium</option>
                            <option>Hard</option>
                        </select>
                    </div>

                    <button onClick={handleGenerate} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px' }}>
                        {generating ? <><RefreshCw className="spin" size={16} /> Generating...</> : 'Generate AI Sheet'}
                    </button>
                </aside>

                <main className="glass-card" style={{ padding: '2.5rem', backgroundColor: 'white' }}>
                    {worksheet ? (
                        <div>
                            <div style={{ textAlign: 'center', marginBottom: '2rem', borderBottom: '2px solid #f1f5f9', paddingBottom: '1.5rem' }}>
                                <h2 style={{ fontSize: '1.8rem' }}>{subject} Worksheet</h2>
                                <p style={{ color: 'var(--text-muted)' }}>Topic: {topic} | Difficulty: {difficulty}</p>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem', padding: '0 2rem' }}>
                                    <span>Name: ___________________</span>
                                    <span>Date: ___/___/___</span>
                                </div>
                            </div>

                            {worksheet.map((q, idx) => (
                                <div key={q.id} style={{ marginBottom: '2rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '1.5rem' }}>
                                    <div style={{ display: 'flex', gap: '8px', marginBottom: '0.8rem' }}>
                                        <span style={{ fontWeight: '800', color: 'var(--primary)', minWidth: '30px' }}>{idx + 1}.</span>
                                        <div style={{ flex: 1 }}>
                                            <p style={{ fontWeight: '600', fontSize: '1.05rem', color: '#1e293b', marginBottom: '8px' }}>
                                                {q.question}
                                                {q.type === 'HOTS' && <span style={{ marginLeft: '10px', fontSize: '0.7rem', background: '#fff7ed', color: '#c2410c', padding: '2px 8px', borderRadius: '4px', border: '1px solid #fed7aa', fontWeight: 'bold' }}>🔥 HOTS</span>}
                                            </p>

                                            {q.type === 'MCQ' && (
                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', paddingLeft: '0.5rem', marginTop: '10px' }}>
                                                    {q.options.map((opt, i) => (
                                                        <div key={i} style={{ padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '0.9rem' }}>
                                                            <span style={{ fontWeight: 'bold', marginRight: '5px' }}>{String.fromCharCode(65 + i)})</span> {opt}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}

                                            {(q.type === 'ShortAnswer' || q.type === 'HOTS') && (
                                                <div style={{ marginTop: '1.5rem' }}>
                                                    <div style={{ height: '1.5px', background: '#e2e8f0', width: '100%', marginBottom: '12px', borderStyle: 'dotted' }}></div>
                                                    <div style={{ height: '1.5px', background: '#e2e8f0', width: '100%', marginBottom: '12px', borderStyle: 'dotted' }}></div>
                                                    {q.type === 'HOTS' && <div style={{ height: '1.5px', background: '#e2e8f0', width: '100%', borderStyle: 'dotted' }}></div>}
                                                </div>
                                            )}

                                            {q.type === 'FillInBlanks' && (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '1rem', color: '#64748b', fontSize: '0.85rem', fontStyle: 'italic' }}>
                                                    <span>Potential Answer: __________________</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{ height: '400px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#94a3b8' }}>
                            <FileText size={60} style={{ marginBottom: '1rem', opacity: 0.3 }} />
                            <p>Configure and generate your worksheet to see the preview here</p>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default WorksheetGenerator;

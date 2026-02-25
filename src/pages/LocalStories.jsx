import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    BookOpen, Sparkles, Save, Trash2, RefreshCw,
    Mail, NotebookPen, MessageSquare, Wand2,
    BookMarked, Copy, Check, ArrowRight, Download, FileText
} from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { getGeminiResponse } from '../services/aiService';
import { jsPDF } from 'jspdf';

// ─── Content Type Definitions ─────────────────────────────────────────────
const CONTENT_TYPES = [
    {
        id: 'story',
        label: 'Story',
        icon: BookOpen,
        color: '#f59e0b',
        bg: '#fffbeb',
        placeholder: 'e.g. The Water Cycle, Photosynthesis, The French Revolution...',
        description: 'Narrative story that teaches a concept through characters & plot',
    },
    {
        id: 'letter',
        label: 'Letter',
        icon: Mail,
        color: '#6366f1',
        bg: '#eef2ff',
        placeholder: 'e.g. A letter to the principal about plastic pollution...',
        description: 'Formal/informal letter format to teach writing conventions',
    },
    {
        id: 'diary',
        label: 'Diary Entry',
        icon: NotebookPen,
        color: '#ec4899',
        bg: '#fdf2f8',
        placeholder: 'e.g. A student who visited a science fair about robotics...',
        description: 'First-person diary entry exploring a topic personally',
    },
    {
        id: 'conversation',
        label: 'Conversation',
        icon: MessageSquare,
        color: '#10b981',
        bg: '#ecfdf5',
        placeholder: 'e.g. A conversation between two friends about saving water...',
        description: 'Dialogue between characters explaining a concept naturally',
    },
];

const LENGTH_OPTIONS = [
    { id: 'short', label: 'Short', words: '80–150 words' },
    { id: 'medium', label: 'Medium', words: '200–350 words' },
    { id: 'long', label: 'Long', words: '450–600 words' },
];

const PARA_OPTIONS = [
    { id: 'small', label: 'Small', desc: '2–3 sentences / paragraph' },
    { id: 'medium', label: 'Medium', desc: '4–5 sentences / paragraph' },
    { id: 'large', label: 'Large', desc: '6–8 sentences / paragraph' },
];

// ─── Component ────────────────────────────────────────────────────────────
const LocalStories = () => {
    const [contentType, setContentType] = useState('story');
    const [selectedClass, setSelectedClass] = useState('Class 5');
    const [topic, setTopic] = useState('');
    const [length, setLength] = useState('medium');
    const [paraSize, setParaSize] = useState('medium');
    const [language, setLanguage] = useState('English');
    const [tone, setTone] = useState('friendly');

    const [generating, setGenerating] = useState(false);
    const [result, setResult] = useState(null);
    const [copied, setCopied] = useState(false);
    const [savedWorks, setSavedWorks] = useLocalStorage('sahayak_stories', []);

    const activeType = CONTENT_TYPES.find(t => t.id === contentType);
    const selLength = LENGTH_OPTIONS.find(l => l.id === length);
    const selPara = PARA_OPTIONS.find(p => p.id === paraSize);

    // Build the AI prompt
    const buildPrompt = () => {
        const classLevel = parseInt(selectedClass.replace(/\D/g, '')) || 5;
        const isLower = classLevel <= 5;

        const formatMap = {
            story: 'A compelling narrative story with characters, setting, and a clear resolution.',
            letter: 'A properly formatted letter with Date, Addressee, Salutation, Body paragraphs, Closing, and Signature.',
            diary: 'A personal diary/journal entry beginning with the date and "Dear Diary,", written in first person.',
            conversation: 'A dialogue with clearly labeled speaker names (e.g. "Ravi:" "Priya:") and natural back-and-forth exchange.',
        };

        return `Act as an Educational Content Creator.

TASK: Create educational content for ${selectedClass} students (Indian context).
TOPIC: "${topic}"
FORMAT: ${activeType.label}
SPECIFIC STYLE: ${formatMap[contentType]}

CONSTRAINTS:
- Language: ${language}
- Length: ${selLength.words}
- Tone: ${tone}
- Paragraph Strategy: ${selPara.desc}
- Detail: Naturally explain the concept through the content.
- Context: Use Indian names/settings.

CRITICAL JSON RULES:
1. Return ONLY valid JSON.
2. Use EXACTLY two keys: "title" and "content".
3. Inside the "content" value, DO NOT use actual newlines. You MUST use "\\n\\n" (escaped backslash n) for paragraph breaks.
4. Escape all double quotes (\\") and other control characters correctly.

JSON STRUCTURE:
{
  "title": "Clear Title",
  "content": "Line 1\\n\\nLine 2..."
}`;
    };

    const handleGenerate = async () => {
        if (!topic.trim()) return;
        setGenerating(true);
        setResult(null);
        try {
            const responseText = await getGeminiResponse(buildPrompt());
            let s = responseText.indexOf('{');
            let e = responseText.lastIndexOf('}');

            if (s !== -1 && e !== -1) {
                let jsonStr = responseText.substring(s, e + 1);

                // ROBUSTNESS LAYER:
                // Handle cases where AI might provide literal newlines inside the string
                // We escape literal newlines only if they are part of a string value
                // but a simpler broad fix for content generation:
                try {
                    const parsed = JSON.parse(jsonStr);
                    setResult({ ...parsed, type: contentType });
                } catch (parseErr) {
                    console.warn("Standard JSON parse failed, attempting lazy recovery...");
                    // Try to fix literal newlines in the content block
                    const fixedJsonStr = jsonStr.replace(/\n/g, '\\n').replace(/\r/g, '\\r');
                    // This might still fail if it escaped the structural newlines
                    // So we fall back to a manual extractor if needed
                    const manualMatch = jsonStr.match(/"content"\s*:\s*"([\s\S]*?)"\s*}/);
                    if (manualMatch) {
                        setResult({
                            title: topic,
                            content: manualMatch[1].replace(/\\n/g, '\n'),
                            type: contentType
                        });
                    } else {
                        throw parseErr;
                    }
                }
            } else {
                setResult({ title: topic, content: responseText, type: contentType });
            }
        } catch (err) {
            console.error("Generation failed:", err);
            // Fallback: Use the raw response as content if everything else fails
            try {
                const responseText = await getGeminiResponse(buildPrompt());
                setResult({ title: topic, content: responseText, type: contentType });
            } catch (e) {
                alert(`Generation failed: ${err.message}`);
            }
        } finally {
            setGenerating(false);
        }
    };

    const handleCopy = () => {
        if (!result) return;
        navigator.clipboard.writeText(`${result.title}\n\n${result.content}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const exportStoryPDF = () => {
        if (!result) return;
        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();

        doc.setFillColor(activeType.color);
        doc.rect(0, 0, pageWidth, 20, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(18);
        doc.text(`Sahayak AI: ${activeType.label}`, pageWidth / 2, 13, { align: 'center' });

        doc.setTextColor(30, 41, 59);
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        const titleLines = doc.splitTextToSize(result.title, pageWidth - 40);
        doc.text(titleLines, 20, 35);

        let yPos = 35 + (titleLines.length * 10);

        doc.setFontSize(10);
        doc.setFont('helvetica', 'italic');
        doc.text(`${selectedClass} • ${language} • ${activeType.label}`, 20, yPos);

        yPos += 15;
        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        const contentLines = doc.splitTextToSize(result.content, pageWidth - 40);

        contentLines.forEach(line => {
            if (yPos > 270) {
                doc.addPage();
                yPos = 20;
            }
            doc.text(line, 20, yPos);
            yPos += 7;
        });

        doc.save(`${result.title.replace(/\s+/g, '_')}.pdf`);
    };

    const exportStoryText = () => {
        if (!result) return;
        const blob = new Blob([`${result.title}\n\n${result.content}`], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${result.title.replace(/\s+/g, '_')}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleSave = () => {
        if (!result) return;
        const newWork = {
            id: Date.now(),
            title: result.title,
            content: result.content,
            type: contentType,
            topic,
            class: selectedClass,
            language,
            date: new Date().toISOString(),
        };
        setSavedWorks([newWork, ...savedWorks]);
        alert('Saved to your library!');
    };

    return (
        <div style={{ maxWidth: '1100px', margin: '0 auto', paddingBottom: '3rem' }}>

            {/* Header */}
            <header style={{ marginBottom: '2rem' }}>
                <h1 className="text-gradient">Creative Writing Studio</h1>
                <p style={{ color: 'var(--text-muted)' }}>
                    Generate stories, letters, diary entries & conversations to teach any concept
                </p>
            </header>

            {/* ── Content Type Tabs ── */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                {CONTENT_TYPES.map(type => {
                    const Icon = type.icon;
                    const active = contentType === type.id;
                    return (
                        <button
                            key={type.id}
                            onClick={() => { setContentType(type.id); setResult(null); }}
                            style={{
                                display: 'flex', alignItems: 'center', gap: '8px',
                                padding: '10px 20px', borderRadius: '50px',
                                border: `2px solid ${active ? type.color : '#e2e8f0'}`,
                                background: active ? type.color : 'white',
                                color: active ? 'white' : '#64748b',
                                cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem',
                                transition: 'all 0.2s', outline: 'none',
                                boxShadow: active ? `0 4px 15px ${type.color}40` : 'none',
                            }}
                        >
                            <Icon size={17} />
                            {type.label}
                        </button>
                    );
                })}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '1.5rem' }}>

                {/* ── LEFT: Controls ── */}
                <aside style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>

                    {/* Class */}
                    <div className="glass-card" style={{ padding: '1.2rem' }}>
                        <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', marginBottom: '8px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            Class / Grade
                        </label>
                        <select
                            value={selectedClass}
                            onChange={e => setSelectedClass(e.target.value)}
                            style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #e2e8f0', outline: 'none', fontSize: '0.95rem', fontWeight: '600' }}
                        >
                            {[...Array(12)].map((_, i) => (
                                <option key={i} value={`Class ${i + 1}`}>Class {i + 1}</option>
                            ))}
                        </select>
                    </div>

                    {/* Language */}
                    <div className="glass-card" style={{ padding: '1.2rem' }}>
                        <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', marginBottom: '8px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            Language
                        </label>
                        <select
                            value={language}
                            onChange={e => setLanguage(e.target.value)}
                            style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #e2e8f0', outline: 'none', fontSize: '0.95rem' }}
                        >
                            {['English', 'Hindi', 'Telugu', 'Tamil', 'Kannada', 'Bengali', 'Marathi'].map(l => (
                                <option key={l}>{l}</option>
                            ))}
                        </select>
                    </div>

                    {/* Tone */}
                    <div className="glass-card" style={{ padding: '1.2rem' }}>
                        <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', marginBottom: '8px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            Tone / Style
                        </label>
                        <select
                            value={tone}
                            onChange={e => setTone(e.target.value)}
                            style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #e2e8f0', outline: 'none', fontSize: '0.95rem' }}
                        >
                            <option value="friendly">Friendly & Relatable</option>
                            <option value="formal">Formal & Academic</option>
                            <option value="humorous">Humorous & Playful</option>
                            <option value="emotional">Emotional & Reflective</option>
                            <option value="dramatic">Dramatic & Suspenseful</option>
                        </select>
                    </div>

                    {/* Length */}
                    <div className="glass-card" style={{ padding: '1.2rem' }}>
                        <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', marginBottom: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            Content Length
                        </label>
                        <div style={{ display: 'flex', gap: '6px' }}>
                            {LENGTH_OPTIONS.map(opt => (
                                <button key={opt.id} onClick={() => setLength(opt.id)}
                                    style={{
                                        flex: 1, padding: '9px 4px', borderRadius: '8px',
                                        border: `2px solid ${length === opt.id ? 'var(--primary)' : '#e2e8f0'}`,
                                        background: length === opt.id ? 'var(--primary-light)' : 'white',
                                        cursor: 'pointer', fontSize: '0.78rem', fontWeight: '700',
                                        color: length === opt.id ? 'var(--primary)' : '#64748b',
                                    }}>
                                    {opt.label}
                                    <div style={{ fontSize: '0.62rem', fontWeight: '400', marginTop: '2px', color: '#94a3b8' }}>{opt.words}</div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Paragraph Size */}
                    <div className="glass-card" style={{ padding: '1.2rem' }}>
                        <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', marginBottom: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            Paragraph Size
                        </label>
                        <div style={{ display: 'flex', gap: '6px' }}>
                            {PARA_OPTIONS.map(opt => (
                                <button key={opt.id} onClick={() => setParaSize(opt.id)}
                                    style={{
                                        flex: 1, padding: '9px 4px', borderRadius: '8px',
                                        border: `2px solid ${paraSize === opt.id ? '#10b981' : '#e2e8f0'}`,
                                        background: paraSize === opt.id ? '#ecfdf5' : 'white',
                                        cursor: 'pointer', fontSize: '0.78rem', fontWeight: '700',
                                        color: paraSize === opt.id ? '#10b981' : '#64748b',
                                    }}>
                                    {opt.label}
                                    <div style={{ fontSize: '0.62rem', fontWeight: '400', marginTop: '2px', color: '#94a3b8' }}>{opt.desc}</div>
                                </button>
                            ))}
                        </div>
                    </div>
                </aside>

                {/* ── RIGHT: Input + Output ── */}
                <main style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

                    {/* Input Card */}
                    <div className="glass-card" style={{ padding: '1.8rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1.5rem' }}>
                            <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: activeType?.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                {activeType && <activeType.icon size={22} color="white" />}
                            </div>
                            <div>
                                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700' }}>Generate a {activeType?.label}</h3>
                                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>{activeType?.description}</p>
                            </div>
                        </div>

                        <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: '700', marginBottom: '8px' }}>
                            Topic / Input Prompt <span style={{ color: '#ef4444' }}>*</span>
                        </label>
                        <textarea
                            value={topic}
                            onChange={e => setTopic(e.target.value)}
                            placeholder={activeType?.placeholder}
                            rows={4}
                            style={{
                                width: '100%', padding: '14px 16px', borderRadius: '12px',
                                border: '2px solid #e2e8f0', outline: 'none', resize: 'vertical',
                                fontSize: '0.95rem', lineHeight: '1.7', boxSizing: 'border-box',
                                fontFamily: 'inherit', transition: 'border-color 0.2s',
                            }}
                            onFocus={e => e.target.style.borderColor = activeType?.color || 'var(--primary)'}
                            onBlur={e => e.target.style.borderColor = '#e2e8f0'}
                        />

                        {/* Config Summary Pills */}
                        <div style={{ display: 'flex', gap: '7px', flexWrap: 'wrap', marginTop: '12px', marginBottom: '16px' }}>
                            {[selectedClass, language, selLength?.label + ' (' + selLength?.words + ')', tone, 'Para: ' + selPara?.label].map((pill, i) => (
                                <span key={i} style={{ fontSize: '0.73rem', padding: '4px 10px', background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: '20px', fontWeight: '500', color: '#64748b' }}>
                                    {pill}
                                </span>
                            ))}
                        </div>

                        <button
                            onClick={handleGenerate}
                            disabled={generating || !topic.trim()}
                            className="btn btn-primary"
                            style={{ width: '100%', padding: '14px', fontSize: '1rem', borderRadius: '12px', gap: '10px', justifyContent: 'center' }}
                        >
                            {generating
                                ? <><RefreshCw className="spin" size={20} /> Generating {activeType?.label}...</>
                                : <><Wand2 size={20} /> Generate {activeType?.label}</>
                            }
                        </button>
                    </div>

                    {/* Output */}
                    <AnimatePresence mode="wait">
                        {generating && !result && (
                            <motion.div key="loading"
                                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                                className="glass-card"
                                style={{ padding: '4rem', textAlign: 'center', color: '#94a3b8' }}
                            >
                                <div className="spin" style={{ display: 'inline-block', marginBottom: '1rem' }}>
                                    <Sparkles size={48} color={activeType?.color} opacity={0.6} />
                                </div>
                                <h3 style={{ color: '#64748b', marginBottom: '5px' }}>Writing your {activeType?.label}...</h3>
                                <p style={{ fontSize: '0.85rem' }}>Crafting age-appropriate content for {selectedClass} • {language}</p>
                            </motion.div>
                        )}

                        {result && !generating && (
                            <motion.div key="result"
                                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                            >
                                <div className="glass-card" style={{
                                    padding: '2.5rem',
                                    background: CONTENT_TYPES.find(t => t.id === result.type)?.bg || '#fffbeb',
                                    borderLeft: `5px solid ${CONTENT_TYPES.find(t => t.id === result.type)?.color || '#f59e0b'}`,
                                }}>
                                    {/* Badge */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.2rem' }}>
                                        <h2 style={{ fontSize: '1.5rem', color: '#1e293b', lineHeight: '1.3', margin: 0 }}>
                                            {result.title}
                                        </h2>
                                        <span style={{
                                            background: CONTENT_TYPES.find(t => t.id === result.type)?.color,
                                            color: 'white', padding: '4px 12px', borderRadius: '20px',
                                            fontSize: '0.72rem', fontWeight: 'bold', textTransform: 'uppercase', flexShrink: 0, marginLeft: '12px',
                                        }}>
                                            {CONTENT_TYPES.find(t => t.id === result.type)?.label}
                                        </span>
                                    </div>

                                    {/* Content */}
                                    <div style={{
                                        fontSize: '1rem', lineHeight: '2', color: '#334155',
                                        whiteSpace: 'pre-wrap', fontFamily: "'Georgia', serif",
                                        background: 'rgba(255,255,255,0.75)', padding: '1.5rem',
                                        borderRadius: '12px', marginBottom: '1.5rem',
                                    }}>
                                        {result.content}
                                    </div>

                                    {/* Actions */}
                                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                        <button onClick={handleSave} className="btn btn-primary" style={{ gap: '8px', padding: '10px 20px' }}>
                                            <Save size={16} /> Save
                                        </button>
                                        <button onClick={exportStoryPDF} className="btn" style={{ gap: '8px', padding: '10px 20px', background: 'white', color: 'var(--primary)', border: '1px solid var(--primary-light)' }}>
                                            <Download size={16} /> PDF
                                        </button>
                                        <button onClick={exportStoryText} className="btn" style={{ gap: '8px', padding: '10px 20px', background: 'white' }}>
                                            <FileText size={16} /> Text
                                        </button>
                                        <button onClick={handleCopy} className="btn" style={{ gap: '8px', padding: '10px 20px', background: 'white' }}>
                                            {copied ? <Check size={16} color="#10b981" /> : <Copy size={16} />}
                                            {copied ? 'Copied!' : 'Copy'}
                                        </button>
                                        <button onClick={handleGenerate} className="btn" style={{ gap: '8px', padding: '10px 20px', background: 'white' }}>
                                            <RefreshCw size={16} /> Regenerate
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* ── Saved Library ── */}
                    {savedWorks.length > 0 && (
                        <div style={{ marginTop: '0.5rem' }}>
                            <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <BookMarked size={20} color="var(--primary)" /> Saved Library ({savedWorks.length})
                            </h3>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1rem' }}>
                                {savedWorks.map(work => {
                                    const type = CONTENT_TYPES.find(t => t.id === work.type);
                                    const Icon = type?.icon || BookOpen;
                                    return (
                                        <div key={work.id} className="glass-card"
                                            style={{ padding: '1.2rem', borderLeft: `4px solid ${type?.color || '#6366f1'}` }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                    <Icon size={14} color={type?.color} />
                                                    <span style={{ fontSize: '0.7rem', color: type?.color, fontWeight: 'bold', textTransform: 'uppercase' }}>{type?.label}</span>
                                                </div>
                                                <button onClick={() => setSavedWorks(savedWorks.filter(w => w.id !== work.id))}
                                                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#cbd5e1', padding: '2px' }}>
                                                    <Trash2 size={13} />
                                                </button>
                                            </div>
                                            <h4 style={{ fontSize: '0.88rem', marginBottom: '4px', color: '#1e293b' }}>{work.title}</h4>
                                            <p style={{ fontSize: '0.72rem', color: '#94a3b8', marginBottom: '8px' }}>
                                                {work.class} • {work.language} • {new Date(work.date).toLocaleDateString()}
                                            </p>
                                            <p style={{
                                                fontSize: '0.78rem', color: '#64748b', lineHeight: '1.5',
                                                overflow: 'hidden', display: '-webkit-box',
                                                WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
                                            }}>
                                                {work.content}
                                            </p>
                                            <button onClick={() => setResult(work)} className="btn"
                                                style={{ marginTop: '10px', fontSize: '0.75rem', padding: '6px 14px', background: type?.bg, color: type?.color, border: `1px solid ${type?.color}40`, gap: '5px' }}>
                                                <ArrowRight size={12} /> View Full
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default LocalStories;

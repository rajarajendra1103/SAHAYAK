import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Volume2, Book, Lightbulb, Loader2 } from 'lucide-react';
import { getSimplifiedDefinition } from '../services/aiService';

const SmartDictionary = () => {
    const [word, setWord] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleSearch = async () => {
        if (!word) return;
        setLoading(true);
        const aiResult = await getSimplifiedDefinition(word);
        if (aiResult) {
            setResult(aiResult);
        }
        setLoading(false);
    };

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <header style={{ marginBottom: '3rem', textAlign: 'center' }}>
                <h1 className="text-gradient">Smart Dictionary</h1>
                <p style={{ color: 'var(--text-muted)' }}>Simplified meanings and child-friendly explanations</p>
            </header>

            <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '3rem', display: 'flex', gap: '10px' }}>
                <div style={{ flex: 1, position: 'relative' }}>
                    <Book style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={20} />
                    <input
                        type="text"
                        placeholder="Type a word..."
                        value={word}
                        onChange={e => setWord(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleSearch()}
                        style={{ width: '100%', padding: '15px 15px 15px 45px', borderRadius: '15px', border: '1px solid #e2e8f0', outline: 'none' }}
                    />
                </div>
                <button onClick={handleSearch} className="btn btn-primary" disabled={loading} style={{ minWidth: '100px' }}>
                    {loading ? <Loader2 className="spin" size={20} /> : 'Search'}
                </button>
            </div>

            {result && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="glass-card"
                    style={{ padding: '3rem' }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                        <div>
                            <h2 style={{ fontSize: '3rem', textTransform: 'capitalize' }}>{result.word}</h2>
                            <p style={{ color: 'var(--primary)', fontWeight: 'bold' }}>{result.pronunciation} <Volume2 size={16} style={{ cursor: 'pointer' }} /></p>
                        </div>
                    </div>

                    <div style={{ marginBottom: '2rem' }}>
                        <h4 style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }}>DEFINITION</h4>
                        <p style={{ fontSize: '1.2rem' }}>{result.definition}</p>
                    </div>

                    <div className="glass-card" style={{ background: 'var(--pastel-purple)', padding: '1.5rem', marginBottom: '2rem' }}>
                        <h4 style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#6d28d9', marginBottom: '0.5rem' }}>
                            <Lightbulb size={20} /> Simplified for Kids
                        </h4>
                        <p style={{ color: '#5b21b6', fontSize: '1.1rem', fontStyle: 'italic' }}>{result.explanationForKids}</p>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                        <div>
                            <h4 style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }}>SYNONYMS</h4>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                {result.synonyms.map(s => <span key={s} style={{ padding: '5px 12px', background: '#f1f5f9', borderRadius: '15px', fontSize: '0.9rem' }}>{s}</span>)}
                            </div>
                        </div>
                        <div>
                            <h4 style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }}>EXAMPLE</h4>
                            <p style={{ fontSize: '1rem', borderLeft: '4px solid var(--primary)', paddingLeft: '1rem' }}>"{result.example}"</p>
                        </div>
                    </div>
                </motion.div>
            )}
        </div>
    );
};

export default SmartDictionary;

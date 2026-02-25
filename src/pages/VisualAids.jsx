import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ImageIcon, Share2, Download, Eraser, Move, Cpu,
    RefreshCw, Wand2, Type, MousePointer2, ArrowRight, Trash2, FileText
} from 'lucide-react';
import { Stage, Layer, Rect, Text, Group, Arrow, Transformer, Circle } from 'react-konva';
import { generateDiagramData } from '../services/aiService';
import { jsPDF } from 'jspdf';

const VisualAids = () => {
    const [topic, setTopic] = useState('');
    const [selectedClass, setSelectedClass] = useState('Class 5');
    const [preferredType, setPreferredType] = useState('Auto');
    const [suggestedType, setSuggestedType] = useState(null);
    const [loading, setLoading] = useState(false);
    const [selectedId, setSelectedId] = useState(null);

    // Canvas State
    const [nodes, setNodes] = useState([]);
    const [edges, setEdges] = useState([]);
    const [title, setTitle] = useState('Untitled Diagram');
    const [styleHint, setStyleHint] = useState('playful');

    const stageRef = useRef(null);
    const trRef = useRef(null);


    const handleGenerate = async () => {
        if (!topic) return;
        setLoading(true);
        setSelectedId(null);
        try {
            const data = await generateDiagramData(topic, selectedClass, preferredType);
            setTitle(data.title);
            setSuggestedType(data.type);
            // Default sizing for nodes if not provided
            const processedNodes = (data.nodes || []).map(n => ({
                ...n,
                width: 120,
                height: data.styleHint === 'playful' ? 100 : 50
            }));
            setNodes(processedNodes);
            setEdges(data.edges || []);
            setStyleHint(data.styleHint || 'playful');
        } catch (error) {
            console.error("Failed to generate diagram:", error);
            alert("Could not generate diagram data. Check console.");
        } finally {
            setLoading(false);
        }
    };

    const handleDragMove = (id, e) => {
        const newNodes = nodes.map(node => {
            if (node.id === id) {
                return { ...node, x: e.target.x(), y: e.target.y() };
            }
            return node;
        });
        setNodes(newNodes);
    };

    const handleTransformEnd = (id, e) => {
        const node = e.target;
        const newNodes = nodes.map(n => {
            if (n.id === id) {
                return {
                    ...n,
                    x: node.x(),
                    y: node.y(),
                    width: Math.max(50, node.width() * node.scaleX()),
                    height: Math.max(30, node.height() * node.scaleY()),
                };
            }
            return n;
        });
        node.scaleX(1);
        node.scaleY(1);
        setNodes(newNodes);
    };

    const downloadDiagram = () => {
        setSelectedId(null); // Deselect before download
        setTimeout(() => {
            const uri = stageRef.current.toDataURL();
            const link = document.createElement('a');
            link.download = `${title.replace(/\s+/g, '_')}.png`;
            link.href = uri;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }, 100);
    };

    const exportToPDF = () => {
        setSelectedId(null);
        setTimeout(() => {
            const doc = new jsPDF();
            const pageWidth = doc.internal.pageSize.getWidth();
            const stage = stageRef.current;
            const dataURL = stage.toDataURL();

            // Header/Branding
            doc.setFillColor(99, 102, 241);
            doc.rect(0, 0, pageWidth, 25, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(22);
            doc.setFont('helvetica', 'bold');
            doc.text('Sahayak Visual Aid', pageWidth / 2, 17, { align: 'center' });

            // Title & Info
            doc.setTextColor(30, 41, 59);
            doc.setFontSize(16);
            doc.text(title, 20, 40);
            doc.setFontSize(10);
            doc.text(`Subject: ${topic} | Level: ${selectedClass}`, 20, 48);
            doc.text(`Generated: ${new Date().toLocaleDateString()}`, pageWidth - 20, 40, { align: 'right' });

            // Add Diagram
            // Konva canvas is 840x600. A4 is ~210x297mm.
            // Ratio is 1.4. Let's fit it.
            doc.addImage(dataURL, 'PNG', 20, 60, pageWidth - 40, (pageWidth - 40) * 0.71);

            doc.save(`VisualAid_${title.replace(/\s+/g, '_')}.pdf`);
        }, 100);
    };

    const deleteSelected = () => {
        if (!selectedId) return;
        setNodes(nodes.filter(n => n.id !== selectedId));
        setEdges(edges.filter(e => e.from !== selectedId && e.to !== selectedId));
        setSelectedId(null);
    };

    const getNode = (id) => nodes.find(n => n.id === id);

    const handleStageClick = (e) => {
        // if click on empty area - remove selection
        if (e.target === e.target.getStage()) {
            setSelectedId(null);
            return;
        }
    };

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', paddingBottom: '2rem' }}>
            <header style={{ marginBottom: '2rem' }}>
                <h1 className="text-gradient">Visual Aids Generator</h1>
                <p style={{ color: 'var(--text-muted)' }}>AI-powered interactive educational canvas</p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '2rem' }}>
                <aside style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div className="glass-card" style={{ padding: '1.5rem' }}>
                        {/* Intelligence link removed as per request */}

                        <div style={{ marginBottom: '1.2rem' }}>
                            <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: '600', marginBottom: '0.5rem' }}>Class / Grade</label>
                            <select
                                value={selectedClass}
                                onChange={e => setSelectedClass(e.target.value)}
                                style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', outline: 'none' }}
                            >
                                {[...Array(12)].map((_, i) => (
                                    <option key={i + 1} value={`Class ${i + 1}`}>Class {i + 1}</option>
                                ))}
                            </select>
                        </div>

                        <div style={{ marginBottom: '1.2rem' }}>
                            <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: '600', marginBottom: '0.5rem' }}>Diagram Type</label>
                            <select
                                value={preferredType}
                                onChange={e => setPreferredType(e.target.value)}
                                style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', outline: 'none' }}
                            >
                                <option value="Auto">Auto (AI Suggests)</option>
                                <option value="Cycle">Cycle (Repeating Process)</option>
                                <option value="FlowChart">Flow Chart (Step-by-Step)</option>
                                <option value="Tree">Tree (Hierarchy)</option>
                                <option value="Block">Block (Components)</option>
                            </select>
                        </div>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: '600', marginBottom: '0.5rem' }}>Topic or Question</label>
                            <textarea
                                placeholder="e.g. Draw water cycle, Create food chain..."
                                value={topic}
                                onChange={e => setTopic(e.target.value)}
                                style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', outline: 'none', minHeight: '80px', resize: 'vertical' }}
                            />
                        </div>

                        <button
                            onClick={handleGenerate}
                            disabled={loading || !topic}
                            className="btn btn-primary"
                            style={{ width: '100%', justifyContent: 'center', gap: '10px' }}
                        >
                            {loading ? <RefreshCw className="spin" size={18} /> : <Wand2 size={18} />}
                            {loading ? 'Thinking...' : 'Generate Diagram'}
                        </button>
                    </div>

                    <div className="glass-card" style={{ padding: '1.2rem' }}>
                        <h4 style={{ marginBottom: '1rem', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <MousePointer2 size={16} /> Canvas Tools
                        </h4>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                            <button className="btn" style={{ fontSize: '0.8rem', padding: '8px', background: '#f8fafc' }}><Type size={14} /> Text</button>
                            <button className="btn" style={{ fontSize: '0.8rem', padding: '8px', background: '#f8fafc' }}><ImageIcon size={14} /> Emoji</button>
                            <button className="btn" style={{ fontSize: '0.8rem', padding: '8px', background: '#f8fafc' }}><ArrowRight size={14} /> Link</button>
                            <button
                                onClick={deleteSelected}
                                disabled={!selectedId}
                                className="btn"
                                style={{ fontSize: '0.8rem', padding: '8px', background: selectedId ? '#fee2e2' : '#f1f5f9', color: selectedId ? '#ef4444' : '#94a3b8' }}
                            >
                                <Trash2 size={14} /> Delete
                            </button>
                        </div>
                    </div>
                </aside>

                <main style={{ position: 'relative' }}>
                    <div className="glass-card" style={{ padding: '0', background: '#f1f5f9', border: '2px dashed #cbd5e1', height: '600px', overflow: 'hidden', position: 'relative' }}>
                        <AnimatePresence mode="wait">
                            {nodes.length > 0 ? (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    key="canvas"
                                    style={{ height: '100%' }}
                                >
                                    <Stage
                                        width={840}
                                        height={600}
                                        ref={stageRef}
                                        onClick={handleStageClick}
                                        onTap={handleStageClick}
                                        style={{ background: 'white', cursor: loading ? 'wait' : 'default' }}
                                    >
                                        <Layer>
                                            {/* Draw Edges */}
                                            {edges.map((edge, i) => {
                                                const start = getNode(edge.from);
                                                const end = getNode(edge.to);
                                                if (!start || !end) return null;

                                                // Calculate center points
                                                const startX = start.x + (start.width || 120) / 2;
                                                const startY = start.y + (start.height || 50) / 2;
                                                const endX = end.x + (end.width || 120) / 2;
                                                const endY = end.y + (end.height || 50) / 2;

                                                return (
                                                    <Group key={`edge-group-${i}`}>
                                                        <Arrow
                                                            points={[startX, startY, endX, endY]}
                                                            pointerLength={10}
                                                            pointerWidth={10}
                                                            fill="#94a3b8"
                                                            stroke="#94a3b8"
                                                            strokeWidth={2}
                                                        />
                                                        {edge.label && (
                                                            <Text
                                                                text={edge.label}
                                                                x={(startX + endX) / 2 - 40}
                                                                y={(startY + endY) / 2 - 10}
                                                                fontSize={11}
                                                                fill="#64748b"
                                                                fontStyle="italic"
                                                                width={80}
                                                                align="center"
                                                            />
                                                        )}
                                                    </Group>
                                                );
                                            })}

                                            {/* Draw Nodes */}
                                            {nodes.map(node => (
                                                <Group
                                                    key={node.id}
                                                    id={node.id}
                                                    x={node.x}
                                                    y={node.y}
                                                    width={node.width || 120}
                                                    height={node.height || 50}
                                                    draggable
                                                    onClick={() => setSelectedId(node.id)}
                                                    onTap={() => setSelectedId(node.id)}
                                                    onDragStart={() => setSelectedId(node.id)}
                                                    onDragMove={(e) => handleDragMove(node.id, e)}
                                                    onTransformEnd={(e) => handleTransformEnd(node.id, e)}
                                                >
                                                    <Rect
                                                        width={node.width || 120}
                                                        height={node.height || 50}
                                                        fill="white"
                                                        shadowBlur={selectedId === node.id ? 15 : 5}
                                                        shadowOpacity={0.1}
                                                        cornerRadius={styleHint === 'playful' ? 20 : 4}
                                                        stroke={selectedId === node.id ? 'var(--primary)' : (node.color || '#e2e8f0')}
                                                        strokeWidth={selectedId === node.id ? 3 : 1}
                                                    />

                                                    {styleHint === 'playful' && !node.emoji && (
                                                        <Circle
                                                            x={(node.width || 120) / 2}
                                                            y={30}
                                                            radius={15}
                                                            fill={node.color || 'var(--primary-light)'}
                                                            opacity={0.5}
                                                        />
                                                    )}

                                                    {styleHint === 'playful' && node.emoji && (
                                                        <Text
                                                            text={node.emoji}
                                                            fontSize={(node.height || 100) * 0.45}
                                                            x={(node.width || 120) / 2 - 22}
                                                            y={(node.height || 100) * 0.15}
                                                        />
                                                    )}
                                                    <Text
                                                        text={node.label}
                                                        fontSize={13}
                                                        fontStyle="bold"
                                                        align="center"
                                                        verticalAlign="middle"
                                                        width={node.width || 120}
                                                        height={node.height || 50}
                                                        padding={styleHint === 'playful' ? 10 : 0}
                                                        offsetY={styleHint === 'playful' ? -25 : 0}
                                                        fill="#1e293b"
                                                    />
                                                </Group>
                                            ))}

                                            {/* Transformer */}
                                            <Transformer
                                                ref={trRef}
                                                boundBoxFunc={(oldBox, newBox) => {
                                                    // limit resize
                                                    if (newBox.width < 50 || newBox.height < 30) {
                                                        return oldBox;
                                                    }
                                                    return newBox;
                                                }}
                                            />
                                        </Layer>
                                    </Stage>

                                    <div style={{ position: 'absolute', top: '20px', left: '20px', display: 'flex', gap: '10px', alignItems: 'center' }}>
                                        <div style={{ background: 'rgba(255,255,255,0.9)', padding: '8px 20px', borderRadius: '30px', fontWeight: 'bold', color: 'var(--primary)', border: '1px solid var(--primary-light)', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}>
                                            {title}
                                        </div>
                                        {suggestedType && (
                                            <div style={{ background: 'var(--primary)', color: 'white', padding: '4px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase' }}>
                                                {suggestedType}
                                            </div>
                                        )}
                                    </div>

                                    <div style={{ position: 'absolute', top: '20px', right: '20px', display: 'flex', gap: '10px' }}>
                                        <button onClick={downloadDiagram} className="btn" style={{ background: 'white', padding: '8px 20px', borderRadius: '30px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', color: 'var(--primary)', fontWeight: 'bold' }}>
                                            <Download size={18} /> PNG
                                        </button>
                                        <button onClick={exportToPDF} className="btn btn-primary" style={{ padding: '8px 20px', borderRadius: '30px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}>
                                            <FileText size={18} /> Export PDF
                                        </button>
                                        <button className="btn" style={{ background: 'white', padding: '10px', borderRadius: '50%', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}>
                                            <Share2 size={18} />
                                        </button>
                                    </div>

                                    <div style={{ position: 'absolute', bottom: '20px', right: '20px', background: 'rgba(255,255,255,0.8)', padding: '5px 12px', borderRadius: '10px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                        Canvas Size: 840x600
                                    </div>
                                </motion.div>
                            ) : (
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="flex-center"
                                    style={{ height: '100%', flexDirection: 'column', color: '#94a3b8' }}
                                >
                                    {loading ? (
                                        <div style={{ textAlign: 'center' }}>
                                            <div className="spin" style={{ marginBottom: '1rem' }}>
                                                <RefreshCw size={60} opacity={0.3} />
                                            </div>
                                            <p style={{ fontWeight: '600' }}>AI is illustrating your lesson...</p>
                                            <p style={{ fontSize: '0.8rem' }}>Structuring nodes and calculating relationships...</p>
                                        </div>
                                    ) : (
                                        <>
                                            <ImageIcon size={60} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                                            <h3 style={{ color: '#64748b', marginBottom: '0.5rem' }}>Visual Aids Canvas</h3>
                                            <p>Diagram preview will appear here</p>
                                            <div style={{ marginTop: '1.5rem', display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
                                                <span style={{ fontSize: '0.75rem', padding: '5px 12px', background: '#e2e8f0', borderRadius: '20px' }}>Water Cycle</span>
                                                <span style={{ fontSize: '0.75rem', padding: '5px 12px', background: '#e2e8f0', borderRadius: '20px' }}>Food Chain</span>
                                                <span style={{ fontSize: '0.75rem', padding: '5px 12px', background: '#e2e8f0', borderRadius: '20px' }}>Parts of Flower</span>
                                            </div>
                                        </>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    <div style={{ marginTop: '1rem', display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--primary)' }}></div>
                            Drag to move
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }}></div>
                            Click to select & resize
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#f59e0b' }}></div>
                            Double-click to edit (Upcoming)
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default VisualAids;

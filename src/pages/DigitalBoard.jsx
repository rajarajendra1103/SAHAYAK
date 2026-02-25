import React, { useState, useRef, useEffect } from 'react';
import { Stage, Layer, Line, Rect, Circle, Text, Group, Arc } from 'react-konva';
import { generateShapeData } from '../services/aiService';
import {
    Square,
    Circle as CircleIcon,
    Type,
    Eraser,
    Pencil,
    Trash2,
    Download,
    Hand,
    Compass,
    Undo,
    Redo,
    RotateCcw,
    Ruler as RulerIcon,
    Component
} from 'lucide-react';

const DigitalBoard = () => {
    const [tool, setTool] = useState('pen');
    const [lines, setLines] = useState([]);
    const [shapes, setShapes] = useState([]);
    const [history, setHistory] = useState([{ lines: [], shapes: [] }]);
    const [historyStep, setHistoryStep] = useState(0);
    const [aiInput, setAiInput] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [stageScale, setStageScale] = useState(1);
    const [stagePos, setStagePos] = useState({ x: 0, y: 0 });
    const [color, setColor] = useState('#1e293b');
    const [activeRuler, setActiveRuler] = useState(false);
    const [activeProtractor, setActiveProtractor] = useState(false);
    const [rulerPos, setRulerPos] = useState({ x: 100, y: 150 });
    const [protractorPos, setProtractorPos] = useState({ x: 400, y: 400 });
    const [currentShape, setCurrentShape] = useState(null);
    const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
    const isDrawing = useRef(false);
    const containerRef = useRef(null);
    const stageRef = useRef(null);

    useEffect(() => {
        if (containerRef.current) {
            const observeTarget = containerRef.current;
            const resizeObserver = new ResizeObserver(entries => {
                for (let entry of entries) {
                    setDimensions({
                        width: entry.contentRect.width,
                        height: entry.contentRect.height
                    });
                }
            });
            resizeObserver.observe(observeTarget);
            return () => resizeObserver.unobserve(observeTarget);
        }
    }, []);

    const saveHistory = (newLines, newShapes) => {
        const newHistory = history.slice(0, historyStep + 1);
        newHistory.push({ lines: newLines, shapes: newShapes });
        setHistory(newHistory);
        setHistoryStep(newHistory.length - 1);
    };

    const undo = () => {
        if (historyStep <= 0) return;
        const previous = history[historyStep - 1];
        setLines(previous.lines);
        setShapes(previous.shapes);
        setHistoryStep(historyStep - 1);
    };

    const redo = () => {
        if (historyStep >= history.length - 1) return;
        const next = history[historyStep + 1];
        setLines(next.lines);
        setShapes(next.shapes);
        setHistoryStep(historyStep + 1);
    };

    const handleMouseUp = () => {
        if (!isDrawing.current) return;
        isDrawing.current = false;

        let newLines = [...lines];
        let newShapes = [...shapes];

        if (currentShape) {
            newShapes.push({ ...currentShape, label: tool.charAt(0).toUpperCase() + tool.slice(1) });
            setShapes(newShapes);
            setCurrentShape(null);
        }

        saveHistory(newLines, newShapes);
    };

    const handleMouseDown = (e) => {
        isDrawing.current = true;
        const stage = e.target.getStage();
        const pos = stage.getRelativePointerPosition();

        const x = pos.x;
        const y = pos.y;

        if (tool === 'pen' || tool === 'eraser') {
            setLines([...lines, { tool, color, points: [x, y] }]);
        } else if (tool === 'rect') {
            setCurrentShape({ type: 'rect', x, y, width: 0, height: 0, color });
        } else if (tool === 'circle') {
            setCurrentShape({ type: 'circle', x, y, radius: 0, color });
        } else if (tool === 'poly') {
            setCurrentShape({ type: 'triangle', x, y, points: [0, 0, 0, 0, 0, 0], color });
        }
    };

    const handleMouseMove = (e) => {
        if (!isDrawing.current) return;
        const stage = e.target.getStage();
        const pos = stage.getRelativePointerPosition();

        const x = pos.x;
        const y = pos.y;

        if (tool === 'pen' || tool === 'eraser') {
            let lastLine = { ...lines[lines.length - 1] };
            lastLine.points = lastLine.points.concat([x, y]);
            const newLines = [...lines];
            newLines[newLines.length - 1] = lastLine;
            setLines(newLines);
        } else if (tool === 'rect' && currentShape) {
            setCurrentShape({ ...currentShape, width: x - currentShape.x, height: y - currentShape.y });
        } else if (tool === 'circle' && currentShape) {
            const rad = Math.sqrt(Math.pow(x - currentShape.x, 2) + Math.pow(y - currentShape.y, 2));
            setCurrentShape({ ...currentShape, radius: rad });
        } else if (tool === 'poly' && currentShape) {
            const dx = x - currentShape.x;
            const dy = y - currentShape.y;
            setCurrentShape({ ...currentShape, points: [0, 0, dx / 2, dy, dx, 0] });
        }
    };

    const handleStageClick = (e) => {
        // Deselect or other logic if needed
    };

    const handleShapeDragEnd = (e, index) => {
        const newShapes = [...shapes];
        newShapes[index] = {
            ...newShapes[index],
            x: e.target.x(),
            y: e.target.y(),
        };
        setShapes(newShapes);
        saveHistory(lines, newShapes);
    };

    const handleWheel = (e) => {
        // Zoom only when Ctrl is held
        if (e.evt.ctrlKey) {
            e.evt.preventDefault();
            const scaleBy = 1.05;
            const stage = e.target.getStage();
            const oldScale = stage.scaleX();
            const pointer = stage.getPointerPosition();

            const mousePointTo = {
                x: (pointer.x - stage.x()) / oldScale,
                y: (pointer.y - stage.y()) / oldScale,
            };

            const newScale = e.evt.deltaY < 0 ? oldScale * scaleBy : oldScale / scaleBy;
            setStageScale(newScale);
            setStagePos({
                x: pointer.x - mousePointTo.x * newScale,
                y: pointer.y - mousePointTo.y * newScale,
            });
        } else {
            // Pan with scroll wheel
            setStagePos({
                x: stagePos.x - e.evt.deltaX,
                y: stagePos.y - e.evt.deltaY
            });
        }
    };

    const handleAiShape = async (e) => {
        if (e.key !== 'Enter' || !aiInput.trim()) return;

        setIsGenerating(true);
        try {
            const data = await generateShapeData(aiInput);
            if (data && data.shapes) {
                const newShapes = [...shapes, ...data.shapes];
                setShapes(newShapes);
                saveHistory(lines, newShapes);
                setAiInput('');
            }
        } catch (error) {
            console.error("AI Shape Error:", error);
            alert("Sorry, I couldn't generate that shape. Try being more specific!");
        } finally {
            setIsGenerating(false);
        }
    };

    const clearBoard = () => {
        setLines([]);
        setShapes([]);
        saveHistory([], []);
    };

    const addSymbol = (sym) => {
        const newShapes = [...shapes, { type: 'text', x: 200, y: 200, text: sym, fontSize: 30, color }];
        setShapes(newShapes);
        saveHistory(lines, newShapes);
    };

    const downloadBoard = () => {
        const uri = stageRef.current.toDataURL();
        const link = document.createElement('a');
        link.download = `sahayak-board-${new Date().getTime()}.png`;
        link.href = uri;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const resetHistory = () => {
        setHistory([{ lines: [], shapes: [] }]);
        setHistoryStep(0);
        setLines([]);
        setShapes([]);
    };

    return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.8rem', overflow: 'hidden' }}>
            <header style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 className="text-gradient" style={{ fontSize: '1.8rem' }}>Digital Board</h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Smart whiteboard for drawing & geometry</p>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={undo} className="btn" style={{ padding: '6px 10px' }} title="Undo" disabled={historyStep <= 0}>
                        <Undo size={16} />
                    </button>
                    <button onClick={redo} className="btn" style={{ padding: '6px 10px' }} title="Redo" disabled={historyStep >= history.length - 1}>
                        <Redo size={16} />
                    </button>
                    <button onClick={resetHistory} className="btn" style={{ padding: '6px 10px', background: '#fef3c7', color: '#d97706' }} title="Clear History">
                        <RotateCcw size={16} />
                    </button>
                    <button onClick={clearBoard} className="btn" style={{ padding: '6px 10px', background: '#fee2e2', color: '#ef4444' }} title="Clear Board">
                        <Trash2 size={16} />
                    </button>
                    <button onClick={downloadBoard} className="btn btn-primary" style={{ padding: '6px 10px' }}>
                        <Download size={16} /> Save
                    </button>
                </div>
            </header>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.8rem', overflow: 'hidden' }}>
                <aside className="glass-card" style={{
                    padding: '0.6rem 1rem',
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: '1rem',
                    width: '100%',
                    overflowX: 'auto',
                    flexShrink: 0
                }}>
                    <input
                        type="color"
                        value={color}
                        onChange={(e) => setColor(e.target.value)}
                        style={{ width: '36px', height: '36px', border: 'none', borderRadius: '50%', cursor: 'pointer', flexShrink: 0 }}
                    />

                    <div style={{ display: 'flex', gap: '6px', borderRight: '1px solid #e2e8f0', paddingRight: '1rem', flexShrink: 0 }}>
                        {[
                            { id: 'pen', icon: Pencil, label: 'Pen' },
                            { id: 'move', icon: Hand, label: 'Move' },
                            { id: 'eraser', icon: Eraser, label: 'Eraser' },
                            { id: 'ruler', icon: RulerIcon, label: 'Ruler', action: () => setActiveRuler(!activeRuler) },
                            { id: 'protractor', icon: Compass, label: 'Protractor', action: () => setActiveProtractor(!activeProtractor) },
                            { id: 'rect', icon: Square, label: 'Rect' },
                            { id: 'circle', icon: CircleIcon, label: 'Circle' },
                            { id: 'poly', icon: Component, label: 'Polygon' }
                        ].map(t => (
                            <button
                                key={t.id}
                                onClick={() => {
                                    if (t.action) t.action();
                                    setTool(t.id);
                                }}
                                title={t.label}
                                style={{
                                    padding: '8px 12px',
                                    borderRadius: '10px',
                                    border: 'none',
                                    background: tool === t.id ? 'var(--primary-light)' : (t.id === 'ruler' && activeRuler) || (t.id === 'protractor' && activeProtractor) ? '#f1f5f9' : 'transparent',
                                    color: tool === t.id ? 'var(--primary)' : 'var(--text-muted)',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    transition: '0.2s',
                                    flexShrink: 0
                                }}
                            >
                                <t.icon size={18} />
                                <span style={{ fontSize: '0.75rem', fontWeight: '600' }}>{t.label}</span>
                            </button>
                        ))}
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'nowrap', gap: '6px', overflowX: 'auto', paddingRight: '0.5rem' }}>
                        {['π', '√', '±', '∞', 'θ', 'Δ', '=', '×', '÷', '≠', '≈', '≤', '≥', '∑', '∫'].map(sym => (
                            <button
                                key={sym}
                                onClick={() => addSymbol(sym)}
                                style={{ width: '32px', height: '32px', borderRadius: '4px', border: '1px solid #e2e8f0', background: 'white', cursor: 'pointer', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                            >
                                {sym}
                            </button>
                        ))}
                    </div>
                </aside>

                <div className="glass-card" style={{ flex: 1, background: 'white', overflow: 'hidden', position: 'relative', display: 'flex', flexDirection: 'column' }}>
                    <div ref={containerRef} style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
                        <Stage
                            width={dimensions.width}
                            height={dimensions.height}
                            ref={stageRef}
                            onMouseDown={handleMouseDown}
                            onMouseMove={handleMouseMove}
                            onMouseUp={handleMouseUp}
                            onClick={handleStageClick}
                            onWheel={handleWheel}
                            scaleX={stageScale}
                            scaleY={stageScale}
                            x={stagePos.x}
                            y={stagePos.y}
                            draggable={tool === 'move'}
                        >
                            <Layer>
                                {lines.map((line, i) => (
                                    <Line
                                        key={i}
                                        points={line.points}
                                        stroke={line.color || "#1e293b"}
                                        strokeWidth={5}
                                        tension={0.5}
                                        lineCap="round"
                                        lineJoin="round"
                                        globalCompositeOperation={
                                            line.tool === 'eraser' ? 'destination-out' : 'source-over'
                                        }
                                    />
                                ))}
                                {shapes.map((shape, i) => {
                                    const areaStr = shape.type === 'rect' ? `Area: ${Math.abs((shape.width * shape.height / 900)).toFixed(2)}cm²` : '';
                                    return (
                                        <Group
                                            key={i}
                                            draggable
                                            x={shape.x}
                                            y={shape.y}
                                            onDragEnd={(e) => handleShapeDragEnd(e, i)}
                                        >
                                            {shape.type === 'rect' && (
                                                <>
                                                    <Rect x={0} y={0} width={shape.width} height={shape.height} stroke={shape.color || "var(--primary)"} strokeWidth={2} fill={shape.fill || 'transparent'} />
                                                    {shape.label && <Text x={0} y={-25} text={shape.label} fontSize={14} fill={shape.color || "var(--primary)"} fontStyle="bold" />}
                                                </>
                                            )}
                                            {shape.type === 'circle' && (
                                                <>
                                                    <Circle x={0} y={0} radius={shape.radius} stroke={shape.color || "var(--primary)"} strokeWidth={2} fill={shape.fill || 'transparent'} />
                                                    {shape.label && <Text x={-20} y={-shape.radius - 25} text={shape.label} fontSize={14} fill={shape.color || "var(--primary)"} fontStyle="bold" />}
                                                </>
                                            )}
                                            {shape.type === 'triangle' && (
                                                <>
                                                    <Line x={0} y={0} points={shape.points} closed stroke={shape.color || "var(--primary)"} strokeWidth={2} fill={shape.fill || 'transparent'} />
                                                    {shape.label && <Text x={0} y={10} text={shape.label} fontSize={14} fill={shape.color || "var(--primary)"} fontStyle="bold" />}
                                                </>
                                            )}
                                            {shape.type === 'line' && (
                                                <Line x={0} y={0} points={shape.points} stroke={shape.color || "black"} strokeWidth={2} />
                                            )}
                                            {shape.type === 'arc' && (
                                                <Arc x={0} y={0} innerRadius={0} outerRadius={shape.radius || 20} angle={shape.angle || 90} fill={shape.color || "red"} opacity={0.3} rotation={shape.rotation || 0} />
                                            )}
                                            {shape.type === 'text' && (
                                                <Text x={0} y={0} text={shape.text} fontSize={shape.fontSize || 16} fill={shape.color || 'black'} fontStyle={shape.fontStyle} />
                                            )}
                                        </Group>
                                    );
                                })}

                                {currentShape && (
                                    <>
                                        {currentShape.type === 'rect' && (
                                            <Rect x={currentShape.x} y={currentShape.y} width={currentShape.width} height={currentShape.height} stroke={color} strokeWidth={2} dash={[5, 5]} />
                                        )}
                                        {currentShape.type === 'circle' && (
                                            <Circle x={currentShape.x} y={currentShape.y} radius={currentShape.radius} stroke={color} strokeWidth={2} dash={[5, 5]} />
                                        )}
                                        {currentShape.type === 'triangle' && (
                                            <Line x={currentShape.x} y={currentShape.y} points={currentShape.points} closed stroke={color} strokeWidth={2} dash={[5, 5]} />
                                        )}
                                    </>
                                )}

                                {activeRuler && (
                                    <Group
                                        x={rulerPos.x}
                                        y={rulerPos.y}
                                        draggable
                                        onDragEnd={(e) => setRulerPos({ x: e.target.x(), y: e.target.y() })}
                                    >
                                        <Rect
                                            width={300} height={40}
                                            fill="rgba(255, 255, 255, 0.9)"
                                            stroke="#94a3b8"
                                            strokeWidth={1}
                                            cornerRadius={5}
                                        />
                                        {[...Array(31)].map((_, i) => (
                                            <Line
                                                key={i}
                                                points={[i * 10, 0, i * 10, i % 10 === 0 ? 15 : i % 5 === 0 ? 10 : 5]}
                                                stroke="#64748b"
                                                strokeWidth={1}
                                            />
                                        ))}
                                        <Text text="0" x={2} y={18} fontSize={10} fill="#64748b" />
                                        <Text text="1cm" x={25} y={18} fontSize={10} fill="#64748b" />
                                        <Text text="2cm" x={55} y={18} fontSize={10} fill="#64748b" />
                                        <Text text="3cm" x={85} y={18} fontSize={10} fill="#64748b" />
                                        <Text text="Sahayak Ruler" x={110} y={25} fontSize={8} fill="#94a3b8" fontStyle="italic" />
                                    </Group>
                                )}

                                {activeProtractor && (
                                    <Group
                                        x={protractorPos.x}
                                        y={protractorPos.y}
                                        draggable
                                        onDragEnd={(e) => setProtractorPos({ x: e.target.x(), y: e.target.y() })}
                                    >
                                        <Circle
                                            radius={100}
                                            fill="rgba(255, 255, 255, 0.7)"
                                            stroke="#ef4444"
                                            strokeWidth={1}
                                            clipFunc={(ctx) => {
                                                ctx.rect(-100, -100, 200, 100);
                                            }}
                                        />
                                        {[...Array(19)].map((_, i) => {
                                            const angle = (i * 10) * (Math.PI / 180);
                                            const x1 = Math.cos(angle - Math.PI) * 100;
                                            const y1 = Math.sin(angle - Math.PI) * 100;
                                            const x2 = Math.cos(angle - Math.PI) * 85;
                                            const y2 = Math.sin(angle - Math.PI) * 85;
                                            return (
                                                <React.Fragment key={i}>
                                                    <Line points={[x1, y1, x2, y2]} stroke="#ef4444" strokeWidth={1} />
                                                    <Text
                                                        text={`${i * 10}`}
                                                        x={x2 - 5} y={y2 - 5}
                                                        fontSize={8} fill="#ef4444"
                                                        rotation={i * 10}
                                                    />
                                                </React.Fragment>
                                            );
                                        })}
                                    </Group>
                                )}
                            </Layer>
                        </Stage>
                    </div>

                    <div style={{ padding: '0.8rem', borderTop: '1px solid #f1f5f9', background: '#f8fafc' }}>
                        <input
                            type="text"
                            placeholder={isGenerating ? "AI is thinking..." : "AI Shape: e.g. 'Draw triangle with base 5cm and show 60 degree angle'"}
                            value={aiInput}
                            disabled={isGenerating}
                            onChange={(e) => setAiInput(e.target.value)}
                            onKeyDown={handleAiShape}
                            style={{
                                width: '100%',
                                padding: '10px 20px',
                                borderRadius: '20px',
                                border: `2px solid ${isGenerating ? 'var(--primary)' : '#e2e8f0'}`,
                                outline: 'none',
                                fontSize: '0.9rem',
                                transition: '0.3s',
                                background: isGenerating ? '#f5f3ff' : 'white'
                            }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DigitalBoard;

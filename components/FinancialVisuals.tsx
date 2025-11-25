
import React, { useState, useEffect, useRef } from 'react';
import { FinancialMetrics, AnalysisResult } from '../types';
import { ScenarioData, generateTechnicalReport, runSelfImprovementAnalysis } from '../services/mathEngine';
import { generateAutoImprovementNarrative, validateAPIConnection } from '../services/geminiService';
import jsQR from 'jsqr';

// --- UTILS ---
const SectionHeader = ({ title, subtitle }: { title: string, subtitle?: string }) => (
    <div className="w-full mb-6 relative z-10">
        <div className="absolute left-0 top-0 w-1 h-full bg-gradient-to-b from-[#D4AF37] to-transparent"></div>
        <div className="pl-4">
            <h2 className="text-[#8A6E0A] font-sacred text-3xl tracking-widest uppercase font-bold glow-text-gold">{title}</h2>
            {subtitle && <p className="text-[#00B4D8] font-mono-tech text-sm tracking-[0.25em] uppercase mt-1 font-bold">{subtitle}</p>}
        </div>
    </div>
);

// --- 1. QR KEY SCANNER & GENERATOR (ENTRY) ---
export const QRKeyEntry: React.FC<{ onScanComplete: () => void }> = ({ onScanComplete }) => {
    const [mode, setMode] = useState<'SCAN' | 'GENERATE'>('SCAN');
    const [scanning, setScanning] = useState(false);
    const [scanError, setScanError] = useState<string | null>(null);
    const [accessGranted, setAccessGranted] = useState(false);
    const [generatedKey, setGeneratedKey] = useState<string | null>(null);
    const [systemState, setSystemState] = useState<'BOOT' | 'API_CHECK' | 'READY' | 'ERROR'>('BOOT');
    
    const fileInputRef = useRef<HTMLInputElement>(null);

    // --- SYSTEM INIT ---
    useEffect(() => {
        const initSystem = async () => {
            setSystemState('API_CHECK');
            const isValid = await validateAPIConnection();
            if (isValid) {
                setSystemState('READY');
            } else {
                setSystemState('ERROR');
            }
        };
        setTimeout(initSystem, 1000); // Simulate boot sequence
    }, []);

    // --- GENERATOR LOGIC ---
    const handleGenerate = () => {
        const uniqueId = `ARQ-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 1000)}`;
        setGeneratedKey(uniqueId);
        setMode('GENERATE');
    };

    const handleEnterWithGenerated = () => {
        setAccessGranted(true);
        setTimeout(onScanComplete, 2000);
    };

    // --- SCANNER LOGIC ---
    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setScanning(true);
        setScanError(null);

        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const context = canvas.getContext('2d');
                if (!context) return;

                canvas.width = img.width;
                canvas.height = img.height;
                context.drawImage(img, 0, 0, img.width, img.height);
                
                const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
                const code = jsQR(imageData.data, imageData.width, imageData.height);

                if (code) {
                    // ACCEPT ANY QR CODE
                    setAccessGranted(true);
                    setTimeout(onScanComplete, 2000);
                } else {
                    setScanError("NO SE DETECTÓ QR VÁLIDO. INTENTE DE NUEVO.");
                    setScanning(false);
                }
            };
            img.src = e.target?.result as string;
        };
        reader.readAsDataURL(file);
    };

    const triggerUpload = () => fileInputRef.current?.click();

    // --- RENDER BOOT SCREEN ---
    if (systemState !== 'READY' && !accessGranted) {
        return (
             <div className="flex flex-col items-center justify-center h-full relative overflow-hidden page-enter bg-black">
                <div className="text-center">
                    <div className="text-[#D4AF37] font-sacred text-4xl animate-pulse mb-4 font-bold">SINAPPTRON PRIME</div>
                    <div className="text-[#00B4D8] font-mono-tech text-xs tracking-widest font-bold">
                        {systemState === 'BOOT' && "INICIALIZANDO NÚCLEO..."}
                        {systemState === 'API_CHECK' && "VERIFICANDO ENLACE NEURONAL (API KEY)..."}
                        {systemState === 'ERROR' && "FALLO CRÍTICO: CONEXIÓN DENEGADA"}
                    </div>
                    {systemState === 'ERROR' && (
                        <div className="mt-8 text-red-500 font-mono text-[10px] bg-red-900/20 p-4 border border-red-500 rounded">
                            ERROR: API KEY INVÁLIDA O AUSENTE<br/>
                            ACCESO RESTRINGIDO AL ARQUITECTO URBINA
                        </div>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center justify-center h-full relative overflow-hidden page-enter">
            {/* Bright Halo Background */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(212,175,55,0.2)_0%,_transparent_70%)] animate-pulse pointer-events-none"></div>
            
            <div className="relative z-10 flex flex-col items-center w-full max-w-md">
                <div className="mb-8 text-center">
                    <h1 className="font-sacred text-5xl text-[#D4AF37] font-black glow-text-gold mb-2 drop-shadow-sm">SINAPPTRON PRIME</h1>
                    <div className="text-[#00B4D8] font-mono-tech text-sm tracking-[0.5em] font-bold">ACCESO UNIVERSAL</div>
                    <div className="text-[9px] text-green-500 font-mono mt-1 font-bold">● ENLACE NEURONAL ACTIVO</div>
                </div>

                {/* MODE SWITCHER */}
                <div className="flex gap-4 mb-6 z-20">
                    <button 
                        onClick={() => setMode('SCAN')}
                        className={`px-6 py-2 rounded-full font-mono-tech font-bold text-xs tracking-widest transition-all ${mode === 'SCAN' ? 'bg-[#D4AF37] text-white shadow-lg' : 'bg-white/50 text-gray-500 hover:bg-[#D4AF37]/10'}`}
                    >
                        ESCANEAR
                    </button>
                    <button 
                        onClick={() => { setMode('GENERATE'); handleGenerate(); }}
                        className={`px-6 py-2 rounded-full font-mono-tech font-bold text-xs tracking-widest transition-all ${mode === 'GENERATE' ? 'bg-[#00B4D8] text-white shadow-lg' : 'bg-white/50 text-gray-500 hover:bg-[#00B4D8]/10'}`}
                    >
                        GENERAR LLAVE
                    </button>
                </div>

                {/* THE CARD (Changes based on mode) */}
                <div className={`relative w-72 h-96 bg-white/40 border-2 rounded-2xl overflow-hidden transition-all duration-500 flex flex-col items-center justify-center backdrop-blur-xl shadow-2xl
                    ${accessGranted ? 'border-[#00B4D8] shadow-[0_0_50px_rgba(0,180,216,0.4)] scale-105' : 
                      scanError ? 'border-red-500 shadow-[0_0_30px_rgba(255,0,0,0.2)]' : 
                      'border-[#D4AF37]'}`}
                >
                    {mode === 'SCAN' ? (
                        /* SCANNER INTERFACE */
                        <div onClick={!scanning ? triggerUpload : undefined} className="w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-white/10 transition-colors">
                            <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" className="hidden" />
                            
                            <div className="w-32 h-32 rounded-full bg-gradient-to-br from-[#D4AF37]/20 to-[#00B4D8]/20 flex items-center justify-center mb-6 relative overflow-hidden shadow-inner group">
                                <div className="absolute inset-0 border-2 border-[#D4AF37] rounded-full animate-spin-slow border-dashed opacity-50"></div>
                                <span className="material-icons text-6xl text-[#D4AF37] relative z-10 group-hover:scale-110 transition-transform">qr_code_scanner</span>
                            </div>
                            <div className="font-sacred text-[#8A6E0A] text-lg font-bold">SUBIR CUALQUIER QR</div>
                            <div className="text-[9px] text-gray-500 font-mono mt-2 uppercase tracking-wide">VERIFICACIÓN UNIVERSAL</div>
                            
                            {/* Scanning Laser */}
                            {scanning && !accessGranted && !scanError && <div className="scan-laser z-20"></div>}
                        </div>
                    ) : (
                        /* GENERATOR INTERFACE */
                        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                            <div className="mb-2 text-[#00B4D8] font-mono-tech text-[10px] font-bold">NUEVA IDENTIDAD GENERADA</div>
                            
                            {/* Generated QR Code (Using API) */}
                            <div className="p-2 bg-white rounded-lg border border-[#D4AF37]/30 shadow-inner mb-4">
                                <img 
                                    src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${generatedKey}&color=D4AF37&bgcolor=FFFFFF`} 
                                    alt="Generated Key" 
                                    className="w-32 h-32 opacity-90 mix-blend-multiply"
                                />
                            </div>
                            
                            <div className="font-mono text-[9px] text-gray-400 break-all mb-4 px-2">{generatedKey}</div>
                            
                            <button 
                                onClick={handleEnterWithGenerated}
                                className="bg-gradient-to-r from-[#D4AF37] to-[#8A6E0A] text-white px-6 py-2 rounded-lg font-bold shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all text-xs tracking-wider"
                            >
                                ACCEDER AHORA
                            </button>
                        </div>
                    )}

                    {/* Feedback Overlays */}
                    {accessGranted && (
                        <div className="absolute inset-0 bg-[#00B4D8]/20 z-30 flex items-center justify-center backdrop-blur-sm">
                            <div className="text-[#005f73] font-mono-tech text-xl font-bold tracking-widest animate-pulse bg-white/80 px-4 py-2 rounded border border-[#00B4D8]">
                                ACCESO CONCEDIDO
                            </div>
                        </div>
                    )}
                    
                    {scanError && (
                         <div className="absolute inset-0 bg-red-500/10 z-30 flex items-center justify-center backdrop-blur-sm">
                            <div className="text-red-600 font-mono-tech text-center px-4 font-bold tracking-widest bg-white/80 py-2 border border-red-500">
                                {scanError}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// --- 2. INPUT GRID (Data Ingest - Light Mode) ---
export const DataInputView: React.FC<{ 
    metrics: FinancialMetrics, 
    setMetrics: (m: FinancialMetrics) => void
}> = ({ metrics, setMetrics }) => {
    const handleChange = (field: keyof FinancialMetrics, value: string) => {
        const num = parseFloat(value);
        setMetrics({ ...metrics, [field]: isNaN(num) ? 0 : num });
    };

    return (
        <div className="flex flex-col h-full overflow-y-auto custom-scrollbar p-2 page-enter">
            <SectionHeader title="INGESTA DE DATOS" subtitle="DETERMINISMO MATEMÁTICO" />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4">
                {[
                    { label: 'INGRESOS (Revenue)', field: 'revenue', icon: 'payments' },
                    { label: 'GASTOS (Expenses)', field: 'expenses', icon: 'shopping_cart' },
                    { label: 'DEUDA (Debt)', field: 'debt', icon: 'account_balance' },
                    { label: 'CAJA (Cash)', field: 'cash', icon: 'savings' },
                    { label: 'ACTIVOS (Assets)', field: 'totalAssets', icon: 'domain' },
                    { label: 'PASIVOS (Liabilities)', field: 'totalLiabilities', icon: 'money_off' },
                    { label: 'CAPITAL DE TRABAJO (Working Cap)', field: 'workingCapital', icon: 'engineering' },
                    { label: 'EBIT', field: 'ebit', icon: 'trending_up' },
                    { label: 'PATRIMONIO (Equity)', field: 'marketValueEquity', icon: 'account_balance_wallet' },
                    { label: 'UTILIDADES RETENIDAS', field: 'retainedEarnings', icon: 'move_to_inbox' }
                ].map((item, idx) => (
                    <div key={item.field} className="relative group">
                        <div className="glass-divine p-4 rounded-xl flex items-center gap-4 transition-all hover:border-[#D4AF37] hover:shadow-lg">
                            <div className="w-12 h-12 rounded-full bg-[#D4AF37]/10 flex items-center justify-center border border-[#D4AF37]/30">
                                <span className="material-icons text-[#D4AF37] text-xl">{item.icon}</span>
                            </div>
                            <div className="flex-grow">
                                <label className="block text-[10px] text-gray-500 font-mono-tech tracking-wider mb-1 font-bold">{item.label}</label>
                                <input
                                    type="number"
                                    value={(metrics as any)[item.field] === 0 ? '' : (metrics as any)[item.field]}
                                    onChange={(e) => handleChange(item.field as keyof FinancialMetrics, e.target.value)}
                                    placeholder="0.00"
                                    className="w-full bg-transparent border-b border-gray-300 text-2xl font-mono text-[#1E293B] focus:border-[#00B4D8] focus:outline-none transition-colors placeholder-gray-300 font-bold"
                                />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            
            <div className="mt-auto p-4 flex justify-center opacity-70 text-[10px] text-[#D4AF37] font-mono-tech font-bold">
                LOS DATOS SE PROCESAN BAJO LUZ DIVINA AL PASAR DE PÁGINA
            </div>
        </div>
    );
};

// --- 3. ORGANIC GRAPH VIEW (Celestial Pulse) ---
export const DetailedGraphView: React.FC<{ metrics: FinancialMetrics }> = ({ metrics }) => {
    
    // Logic remains same, visuals updated for light mode
    const createOrganicPath = (seed: number, amplitude: number, phase: number) => {
        const points = [];
        const segments = 20;
        const width = 100;
        for (let i = 0; i <= segments; i++) {
            const x = (i / segments) * width;
            const normalizedAmp = Math.min(amplitude / 1000, 40); 
            const y = 50 + 
                      Math.sin(i * 0.5 + phase) * (normalizedAmp * 0.5) + 
                      Math.sin(i * 1.2 + seed) * (normalizedAmp * 0.2); 
            points.push(`${x},${y}`);
        }
        let d = `M ${points[0]}`;
        for (let i = 1; i < points.length - 2; i++) {
            const [x0, y0] = points[i].split(',').map(Number);
            const [x1, y1] = points[i+1].split(',').map(Number);
            const mx = (x0 + x1) / 2;
            const my = (y0 + y1) / 2;
            d += ` Q ${x0},${y0} ${mx},${my}`;
        }
        d += ` T ${points[points.length-1]}`;
        return d;
    };

    const particles = Array.from({ length: 15 }).map((_, i) => ({
        cx: Math.random() * 100,
        cy: 50 + (Math.random() * 20 - 10),
        r: Math.random() * 0.8 + 0.2,
        delay: Math.random() * 3
    }));

    return (
        <div className="flex flex-col h-full overflow-y-auto custom-scrollbar p-2 page-enter">
            <SectionHeader title="LÓGICA VITAL" subtitle="VISUALIZACIÓN ORGÁNICA DE FLUJOS" />

            {/* Main Chart Card (Light) */}
            <div className="relative w-full h-80 bg-white/60 border border-[#D4AF37]/40 rounded-2xl mb-6 overflow-hidden backdrop-blur-xl shadow-lg">
                
                {/* HUD Overlay */}
                <div className="absolute top-4 left-4 z-20">
                    <h3 className="text-[#8A6E0A] font-mono-tech text-xs tracking-[0.3em] font-bold flex items-center gap-2">
                        <span className="w-2 h-2 bg-[#D4AF37] rounded-full animate-pulse"></span>
                        PULSO FINANCIERO
                    </h3>
                    <div className="text-[#1E293B] font-sacred text-4xl mt-1 font-bold">
                        {metrics.netFlow >= 0 ? '+' : '-'}${Math.abs(metrics.netFlow).toLocaleString()}
                    </div>
                </div>

                <div className="absolute bottom-4 right-4 z-20 text-right">
                    <h3 className="text-[#00B4D8] font-mono-tech text-xs tracking-[0.3em] font-bold">CAPITAL VITAL</h3>
                    <div className="text-[#0F172A] font-mono text-2xl mt-1 font-bold">
                        ${metrics.cash.toLocaleString()}
                    </div>
                </div>

                {/* SVG Canvas */}
                <svg className="w-full h-full absolute inset-0 preserve-3d" viewBox="0 0 100 100" preserveAspectRatio="none">
                    <defs>
                        <linearGradient id="goldGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" style={{ stopColor: '#D4AF37', stopOpacity: 0.6 }} />
                            <stop offset="100%" style={{ stopColor: '#D4AF37', stopOpacity: 0 }} />
                        </linearGradient>
                         <filter id="glow">
                            <feGaussianBlur stdDeviation="0.5" result="coloredBlur"/>
                            <feMerge>
                                <feMergeNode in="coloredBlur"/>
                                <feMergeNode in="SourceGraphic"/>
                            </feMerge>
                        </filter>
                    </defs>

                    <path d="M 0 50 L 100 50" stroke="rgba(0,0,0,0.1)" strokeWidth="0.5" strokeDasharray="2 2" />

                    {/* Secondary Line (Cyan) */}
                    <path 
                        d={createOrganicPath(123, metrics.cash || 1000, 2)} 
                        fill="none" 
                        stroke="#00B4D8" 
                        strokeWidth="0.5"
                        className="flow-animate opacity-60"
                        filter="url(#glow)"
                    />

                    {/* Main Line (Gold) */}
                    <path 
                        d={`${createOrganicPath(456, Math.abs(metrics.netFlow), 0)} L 100 100 L 0 100 Z`} 
                        fill="url(#goldGradient)" 
                        className="opacity-40"
                    />
                    
                    <path 
                        d={createOrganicPath(456, Math.abs(metrics.netFlow), 0)} 
                        fill="none" 
                        stroke={metrics.netFlow >= 0 ? "#D4AF37" : "#FF3333"} 
                        strokeWidth="1"
                        strokeLinecap="round"
                        filter="url(#glow)"
                        className="path-animate"
                    />

                    {/* Particles */}
                    {particles.map((p, i) => (
                        <circle 
                            key={i}
                            cx={p.cx} 
                            cy={p.cy} 
                            r={p.r} 
                            fill={metrics.netFlow >= 0 ? "#D4AF37" : "#FF3333"}
                            className="particle"
                            style={{ animationDelay: `${p.delay}s`, transformBox: 'fill-box', transformOrigin: 'center' }}
                        />
                    ))}
                </svg>
            </div>

            {/* Proof Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="glass-divine p-4 rounded-xl border-l-4 border-[#D4AF37] relative overflow-hidden group">
                    <div className="absolute right-2 top-2 opacity-20">
                         <span className="material-icons text-5xl text-[#D4AF37]">hourglass_empty</span>
                    </div>
                    <div className="text-gray-500 font-mono-tech text-[10px] mb-1 font-bold">VERIFICACIÓN RUNWAY</div>
                    <div className="font-mono text-[#8A6E0A] text-[10px] mb-2 bg-[#D4AF37]/10 p-1 rounded inline-block">
                        floor({metrics.cash} / |{metrics.netFlow}| * 30)
                    </div>
                    <div className="text-3xl text-[#1E293B] font-sacred text-right relative z-10 font-bold">
                        {metrics.runwayDays === 9999 ? '∞' : metrics.runwayDays} <span className="text-xs text-gray-500">DÍAS</span>
                    </div>
                </div>

                <div className="glass-divine p-4 rounded-xl border-l-4 border-[#00B4D8] relative overflow-hidden group">
                     <div className="absolute right-2 top-2 opacity-20">
                         <span className="material-icons text-5xl text-[#00B4D8]">analytics</span>
                    </div>
                    <div className="text-gray-500 font-mono-tech text-[10px] mb-1 font-bold">VERIFICACIÓN Z-SCORE</div>
                    <div className="font-mono text-[#005f73] text-[10px] mb-2 bg-[#00B4D8]/10 p-1 rounded inline-block">
                        1.2X1 + 1.4X2 + 3.3X3 + 0.6X4...
                    </div>
                    <div className="text-3xl text-[#1E293B] font-sacred text-right relative z-10 font-bold">
                        {metrics.altmanZScore}
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- 4. HOLOGRAPHIC FUTURE (Monte Carlo Light) ---
export const MonteCarloPanel: React.FC<{ projections: ScenarioData[] }> = ({ projections }) => {
    return (
        <div className="flex flex-col h-full overflow-y-auto custom-scrollbar p-2 page-enter">
            <SectionHeader title="CRONOLOGÍA FUTURA" subtitle="PROYECCIÓN HOLOGRÁFICA" />

            <div className="space-y-6">
                {projections.map((proj, idx) => (
                    <div key={idx} className="relative group">
                        <div className="glass-divine p-6 rounded-2xl relative overflow-hidden transition-all duration-500 hover:shadow-xl hover:border-[#8B5CF6]/50">
                            
                            <div className="absolute -right-10 -top-10 w-40 h-40 bg-gradient-to-br from-[#00B4D8]/20 to-transparent rounded-full blur-3xl group-hover:from-[#00B4D8]/30 transition-all"></div>
                            
                            <div className="flex justify-between items-center mb-6 relative z-10">
                                <div className="flex items-center gap-3">
                                    <span className="material-icons text-gray-400 text-lg">schedule</span>
                                    <span className="font-mono-tech text-[#00B4D8] text-xl font-bold">T+{proj.month} MESES</span>
                                </div>
                                <div className="h-px flex-grow bg-gradient-to-r from-gray-300 to-transparent mx-6"></div>
                            </div>

                            <div className="grid grid-cols-2 gap-8 relative z-10">
                                <div className="text-right border-r border-gray-200 pr-6">
                                    <div className="text-[10px] text-red-500 font-bold tracking-widest mb-2 flex items-center justify-end gap-1">
                                        <span className="material-icons text-[12px]">trending_down</span> CAOS
                                    </div>
                                    <div className="text-2xl font-mono text-gray-400 group-hover:text-red-500 transition-colors">
                                        ${proj.catastrophic.toLocaleString()}
                                    </div>
                                </div>
                                
                                <div className="pl-6">
                                    <div className="text-[10px] text-[#D4AF37] font-bold tracking-widest mb-2 flex items-center gap-1">
                                        GLORIA <span className="material-icons text-[12px]">trending_up</span>
                                    </div>
                                    <div className="text-2xl font-mono text-gray-800 group-hover:text-[#D4AF37] transition-colors font-bold glow-text-gold">
                                        ${proj.beneficial.toLocaleString()}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

// --- 5. DOSSIER (Summary Light) ---
export const DossierView: React.FC<{ metrics: FinancialMetrics, hash: string }> = ({ metrics, hash }) => {
    return (
        <div className="flex flex-col h-full overflow-y-auto custom-scrollbar p-2 page-enter">
            <SectionHeader title="DOSSIER V9.0" subtitle="VEREDICTO DETERMINISTA" />

            <div className="glass-divine p-8 rounded-2xl mb-6 border border-[#D4AF37]/30 relative shadow-xl">
                <div className="absolute top-4 right-4 opacity-30">
                    <span className="material-icons text-5xl text-[#D4AF37]">verified_user</span>
                </div>
                
                <div className="mb-6">
                    <h3 className="text-gray-500 text-xs font-mono-tech mb-3 font-bold">DIAGNÓSTICO FORENSE</h3>
                    <p className="text-md text-[#1E293B] font-mono leading-relaxed border-l-4 border-[#D4AF37] pl-4 font-medium">
                        {metrics.forensicDiagnosis}
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-6 mt-8">
                    <div className="bg-red-50 p-4 rounded-xl border border-red-200">
                        <div className="text-red-600 text-[10px] font-bold mb-2">CORTE NECESARIO</div>
                        <div className="text-2xl font-mono text-gray-800 font-bold">${metrics.surgicalCut.toLocaleString()}</div>
                        <div className="mt-2 text-[9px] text-red-400 font-mono-tech border-t border-red-100 pt-1">
                            FORMULA: abs(Flujo_Neto)
                        </div>
                    </div>
                    <div className="bg-cyan-50 p-4 rounded-xl border border-cyan-200">
                        <div className="text-[#005f73] text-[10px] font-bold mb-2">INYECCIÓN VITAL</div>
                        <div className="text-2xl font-mono text-gray-800 font-bold">${metrics.surgicalInject.toLocaleString()}</div>
                        <div className="mt-2 text-[9px] text-[#005f73] font-mono-tech border-t border-cyan-100 pt-1">
                            FORMULA: (Burn_Rate * {metrics.auditState === 'CRÍTICO' ? '6' : '3'}) - Caja
                        </div>
                    </div>
                </div>
            </div>

            <div className="text-center mt-auto py-8">
                <div className="text-[10px] text-gray-500 font-mono-tech uppercase tracking-widest mb-2 font-bold">Sello de Integridad Cuántica</div>
                <div className="text-[9px] text-[#6D28D9] font-mono break-all px-6 opacity-80">{hash}</div>
            </div>
        </div>
    );
};

// --- 6. FINAL REPORT (Technical Light) ---
export const FinalReportView: React.FC<{ metrics: FinancialMetrics }> = ({ metrics }) => {
    const reportText = generateTechnicalReport(metrics);
    return (
        <div className="flex flex-col h-full overflow-hidden page-enter p-2">
            <SectionHeader title="INFORME TÉCNICO" subtitle="DOCUMENTO FINAL" />
            <div className="flex-grow bg-[#F8FAFC] border border-[#E2E8F0] p-6 rounded-xl overflow-y-auto custom-scrollbar font-mono text-[10px] text-gray-600 leading-relaxed shadow-inner">
                {reportText}
            </div>
             <div className="mt-4 border-t border-[#E2E8F0] pt-6 pb-10">
                <div className="w-full h-32 bg-white border-2 border-dashed border-[#D4AF37]/40 rounded-xl flex flex-col items-center justify-center cursor-crosshair hover:bg-[#D4AF37]/5 transition-colors">
                     <span className="material-icons text-[#D4AF37] text-3xl">draw</span>
                     <span className="text-[#8A6E0A] text-xs mt-2 font-bold">FIRMA DIGITAL DEL ARQUITECTO</span>
                </div>
            </div>
        </div>
    );
};

// --- 7. AUTO-IMPROVEMENT (Light) ---
export const SelfImprovementView: React.FC = () => {
    const [result, setResult] = useState<AnalysisResult | null>(null);
    const [analyzing, setAnalyzing] = useState(false);
    const [narrative, setNarrative] = useState<string>('');
    const scrollRef = useRef<HTMLDivElement>(null);

    const runAnalysis = async () => {
        setAnalyzing(true);
        setResult(null);
        setNarrative('');
        const analysisData = await runSelfImprovementAnalysis();
        setTimeout(async () => {
            setResult(analysisData);
            setAnalyzing(false);
            const textReport = analysisData.consoleOutput.join('\n');
            const aiVoice = await generateAutoImprovementNarrative(textReport);
            setNarrative(aiVoice);
        }, 2000);
    };

    useEffect(() => {
        if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }, [result]);

    return (
        <div className="flex flex-col h-full overflow-hidden p-2 page-enter">
            <SectionHeader title="AUTO-MEJORA" subtitle="ROADMAP 2024-2074" />
            
            <button 
                onClick={runAnalysis}
                disabled={analyzing}
                className="w-full py-5 mb-6 bg-gradient-to-r from-[#D4AF37] to-[#8A6E0A] text-white font-mono-tech font-bold text-lg shadow-lg hover:shadow-xl transition-all flex justify-center items-center gap-3 rounded-xl transform hover:scale-[1.01]"
            >
                {analyzing ? <span className="material-icons animate-spin">sync</span> : <span className="material-icons">upgrade</span>}
                {analyzing ? 'EVOLUCIONANDO...' : 'INICIAR PROTOCOLO DE EVOLUCIÓN'}
            </button>

            <div className="flex-grow flex flex-col gap-4 overflow-hidden">
                <div className="flex-1 bg-[#0F172A] border-2 border-[#D4AF37] p-4 font-mono text-[11px] text-[#00F0FF] overflow-y-auto custom-scrollbar rounded-xl shadow-2xl" ref={scrollRef}>
                    {!result && !analyzing && <div className="opacity-50 text-center mt-20 text-[#D4AF37]">ESPERANDO ORDEN DEL ARQUITECTO...</div>}
                    {analyzing && <div className="animate-pulse text-center mt-20 text-[#00F0FF]">ACCEDIENDO AL NÚCLEO...</div>}
                    {result && result.consoleOutput.map((line, i) => (
                        <div key={i} className="mb-1 border-b border-[#00F0FF]/10 pb-1">{line}</div>
                    ))}
                </div>
                {narrative && (
                    <div className="min-h-32 bg-[#D4AF37]/10 border-t-2 border-[#D4AF37] p-4 overflow-y-auto custom-scrollbar rounded-b-xl">
                        <p className="text-[#8A6E0A] text-sm italic font-medium">"{narrative}"</p>
                    </div>
                )}
            </div>
        </div>
    );
};

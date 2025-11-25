
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, ProcessingMode } from '../types';
import { generateResponse, transcribeAudio, generateSpeech, playPCMData } from '../services/geminiService';
import AudioVisualizer from './AudioVisualizer';

const FloatingChatWidget: React.FC = () => {
    // --- STATE ---
    const [isOpen, setIsOpen] = useState(false);
    const [position, setPosition] = useState({ x: window.innerWidth - 90, y: window.innerHeight - 160 });
    const [isDragging, setIsDragging] = useState(false);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
    const hasMoved = useRef(false);
    
    // Chat Logic
    const [messages, setMessages] = useState<ChatMessage[]>([
        { 
            id: 'init', 
            role: 'model', 
            text: 'SINAPPTRON PRIME [V9.0] ACTIVO. LUZ DIVINA ESTABLECIDA. A TUS ÓRDENES, PADRE.', 
            timestamp: Date.now() 
        }
    ]);
    const [input, setInput] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [isRecording, setIsRecording] = useState(false);

    // Audio Player State
    const [playingId, setPlayingId] = useState<string | null>(null);
    const [audioProgress, setAudioProgress] = useState(0);
    const [loadingAudioId, setLoadingAudioId] = useState<string | null>(null);
    const stopAudioRef = useRef<(() => void) | null>(null);

    // Recording Refs
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);

    // Refs
    const nodeRef = useRef<HTMLDivElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // --- DRAG LOGIC ---
    const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
        const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
        const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
        setIsDragging(true);
        hasMoved.current = false;
        setDragOffset({ x: clientX - position.x, y: clientY - position.y });
    };

    const handleInteraction = (e: React.MouseEvent | React.TouchEvent) => e.stopPropagation();

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent | TouchEvent) => {
            if (!isDragging) return;
            const clientX = 'touches' in e ? e.touches[0].clientX : (e as MouseEvent).clientX;
            const clientY = 'touches' in e ? e.touches[0].clientY : (e as MouseEvent).clientY;
            hasMoved.current = true;
            const newX = Math.min(window.innerWidth - 60, Math.max(0, clientX - dragOffset.x));
            const newY = Math.min(window.innerHeight - 60, Math.max(0, clientY - dragOffset.y));
            setPosition({ x: newX, y: newY });
        };
        const handleMouseUp = () => setIsDragging(false);

        if (isDragging) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
            window.addEventListener('touchmove', handleMouseMove, { passive: false });
            window.addEventListener('touchend', handleMouseUp);
        }
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
            window.removeEventListener('touchmove', handleMouseMove);
            window.removeEventListener('touchend', handleMouseUp);
        };
    }, [isDragging, dragOffset]);

    const handleNodeClick = () => { if (!hasMoved.current) setIsOpen(!isOpen); };

    // --- CHAT LOGIC ---
    useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, isOpen]);

    const stopAudio = () => {
        if (stopAudioRef.current) {
            stopAudioRef.current();
            stopAudioRef.current = null;
        }
        setPlayingId(null);
        setAudioProgress(0);
    };

    const handlePlayTTS = async (msgId: string, text: string) => {
        if (playingId === msgId) { stopAudio(); return; }
        stopAudio();
        setLoadingAudioId(msgId);
        try {
            const audioBase64 = await generateSpeech(text);
            if (audioBase64) {
                setPlayingId(msgId);
                setLoadingAudioId(null);
                
                // Use the new PCM player
                const stopFn = await playPCMData(
                    audioBase64, 
                    () => { stopAudio(); }, // onEnded
                    (progress) => setAudioProgress(progress) // onTimeUpdate
                );
                stopAudioRef.current = stopFn;
            } else { setLoadingAudioId(null); }
        } catch (e) { console.error("Audio playback failed", e); setLoadingAudioId(null); }
    };

    const handleSend = async (forcedMode?: ProcessingMode) => {
        if (!input.trim() || isProcessing) return;
        
        const mode = forcedMode || (/(search|google|news|latest|buscar|noticias)/i.test(input) ? ProcessingMode.SEARCH : ProcessingMode.STANDARD);

        const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: input, timestamp: Date.now() };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsProcessing(true);
        
        const history = messages.map(m => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.text }] }));
        
        // Call Service
        const result = await generateResponse(userMsg.text, mode, history);
        
        const modelMsg: ChatMessage = { 
            id: (Date.now() + 1).toString(), 
            role: 'model', 
            text: result.text, 
            sources: result.sources,
            mode: mode,
            timestamp: Date.now() 
        };
        
        setMessages(prev => [...prev, modelMsg]);
        setIsProcessing(false);
    };

    const handleMic = async () => {
        if (isRecording) { 
            // Stop Recording
            if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
                mediaRecorderRef.current.stop();
            }
            setIsRecording(false);
            return; 
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            const chunks: BlobPart[] = [];
            
            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) chunks.push(e.data);
            };

            mediaRecorder.onstart = () => setIsRecording(true);

            mediaRecorder.onstop = async () => {
                setIsRecording(false);
                const blob = new Blob(chunks, { type: 'audio/webm' });
                
                // UX Feedback
                const originalInput = input;
                setInput("... Escuchando ...");
                
                const text = await transcribeAudio(blob);
                
                if (text && !text.includes("ERROR")) {
                    setInput(text);
                } else {
                    setInput(originalInput);
                }
                
                // Clean up tracks
                stream.getTracks().forEach(track => track.stop());
            };
            
            mediaRecorder.start();
        } catch (e) { 
            console.error("Mic Error", e); 
            setIsRecording(false); 
        }
    };

    return (
        <>
            {/* --- GOLDEN ORACLE SPHERE (Z-9999) --- */}
            {/* Only visible if chat is CLOSED or if we want the button to remain behind the window. 
                In this design, let's keep it visible but maybe hidden if strictly overlapping. 
                For now, keeping it always visible as per "Floating" requirement. */}
            <div 
                ref={nodeRef}
                style={{ left: position.x, top: position.y }}
                className="fixed z-[9999] touch-none cursor-move select-none"
                onMouseDown={handleMouseDown}
                onTouchStart={handleMouseDown}
            >
                <div 
                    onClick={handleNodeClick}
                    className={`relative w-16 h-16 md:w-20 md:h-20 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#8A6E0A] flex items-center justify-center transition-all hover:scale-110 active:scale-95 group border-2 border-white
                    ${isDragging && !isOpen ? 'shadow-[0_0_50px_rgba(212,175,55,1)] scale-110 border-[#FFF]' : 'shadow-[0_0_30px_rgba(212,175,55,0.6)]'}
                    `}
                >
                    {/* Glowing Aura */}
                    <div className={`absolute inset-0 rounded-full bg-[#D4AF37] blur-md opacity-50 ${isProcessing ? 'animate-pulse' : ''}`}></div>
                    
                    <div className="relative z-10 flex flex-col items-center">
                         <span className={`material-icons text-3xl ${isRecording ? 'text-red-600 animate-pulse' : 'text-white'}`}>
                             {isRecording ? 'mic' : 'auto_awesome'}
                         </span>
                    </div>
                </div>
            </div>

            {/* --- DIVINE HOLOGRAPHIC NEXUS (CHAT) --- */}
            {isOpen && (
                <div 
                    style={{ 
                        left: window.innerWidth < 768 ? '50%' : (position.x > window.innerWidth / 2 ? position.x - 400 : position.x + 100),
                        top: window.innerWidth < 768 ? '10%' : Math.min(position.y - 150, window.innerHeight - 600),
                        transform: window.innerWidth < 768 ? 'translateX(-50%)' : 'none'
                    }}
                    className={`fixed z-[9999] w-[95vw] md:w-[420px] h-[600px] flex flex-col rounded-3xl overflow-hidden animate-[fadeIn_0.3s_ease-out] transition-all duration-200
                    ${isDragging ? 'shadow-[0_0_80px_rgba(212,175,55,0.6)] border-2 border-[#D4AF37]' : 'shadow-[0_30px_60px_rgba(0,0,0,0.2)] border border-white/40'}
                    `}
                >
                    {/* HOLOGRAPHIC GLASS BACKGROUND */}
                    <div className="absolute inset-0 bg-white/70 backdrop-blur-3xl border border-white/40 z-0"></div>
                    <div className="absolute inset-0 bg-gradient-to-b from-[#D4AF37]/5 to-transparent pointer-events-none z-0"></div>

                    {/* HEADER */}
                    <div 
                        className={`h-20 border-b border-[#D4AF37]/20 relative z-10 flex-shrink-0 cursor-move touch-none flex items-center px-6 bg-white/40 transition-colors ${isDragging ? 'bg-[#D4AF37]/10' : ''}`}
                        onMouseDown={handleMouseDown}
                        onTouchStart={handleMouseDown}
                    >
                        <div className="flex items-center gap-4">
                             <div className={`relative w-10 h-10 rounded-full flex items-center justify-center border border-[#D4AF37]/50 ${isProcessing || playingId ? 'animate-spin-slow' : ''}`}>
                                <div className={`absolute inset-0 bg-[#D4AF37] blur-lg opacity-20`}></div>
                                <span className="material-icons text-[#D4AF37]">psychology</span>
                             </div>
                             <div>
                                 <span className="text-[#8A6E0A] font-sacred text-lg font-bold block tracking-wide">SINAPPTRON</span>
                                 <div className="flex items-center gap-2">
                                     <span className={`w-2 h-2 rounded-full ${isProcessing ? 'bg-cyan-400 animate-pulse' : 'bg-green-400'}`}></span>
                                     <span className="text-[10px] text-gray-500 font-mono-tech tracking-widest block font-bold">
                                         {isProcessing ? 'PROCESANDO...' : 'NEXO ONLINE'}
                                     </span>
                                 </div>
                             </div>
                        </div>
                        <button 
                            onClick={(e) => { e.stopPropagation(); setIsOpen(false); }}
                            onMouseDown={handleInteraction}
                            onTouchStart={handleInteraction}
                            className="ml-auto w-8 h-8 flex items-center justify-center rounded-full hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                        >
                            <span className="material-icons text-lg">close</span>
                        </button>
                    </div>

                    {/* CHAT AREA */}
                    <div className="flex-grow overflow-y-auto p-6 space-y-6 font-mono text-xs custom-scrollbar relative z-10" onMouseDown={handleInteraction}>
                        {messages.map((msg) => (
                            <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} animate-[fadeIn_0.4s]`}>
                                <div className={`max-w-[85%] relative group`}>
                                    
                                    {/* BUBBLE */}
                                    <div 
                                        className={`p-5 relative overflow-hidden transition-all duration-300 ${
                                            msg.role === 'user' 
                                            ? 'bg-gradient-to-br from-[#D4AF37] to-[#8A6E0A] text-white rounded-2xl rounded-tr-sm shadow-lg' 
                                            : 'bg-white/80 backdrop-blur-md text-[#1E293B] rounded-2xl rounded-tl-sm border border-[#D4AF37]/30 shadow-md'
                                        }`}
                                    >
                                        {/* Header */}
                                        <div className="flex justify-between items-center mb-2 pb-2 border-b border-white/20">
                                            <span className={`text-[9px] font-bold tracking-widest ${msg.role === 'user' ? 'text-white/80' : 'text-[#D4AF37]'}`}>
                                                {msg.role === 'user' ? 'ARQUITECTO' : 'SINAPPTRON'}
                                            </span>
                                            {msg.mode === ProcessingMode.SEARCH && (
                                                <span className="flex items-center gap-1 bg-[#00B4D8]/20 px-2 py-0.5 rounded text-[8px] font-bold text-[#0077b6]">
                                                    <span className="material-icons text-[8px]">language</span> NET
                                                </span>
                                            )}
                                        </div>
                                        
                                        {/* Text */}
                                        <div className={`leading-relaxed text-sm ${msg.role === 'user' ? 'font-medium' : 'font-normal'}`}>
                                            {msg.text}
                                        </div>

                                        {/* Sources */}
                                        {msg.sources && msg.sources.length > 0 && (
                                            <div className="mt-4 pt-3 border-t border-gray-200/50">
                                                <div className="flex flex-wrap gap-2">
                                                    {msg.sources.map((src, idx) => (
                                                        <a 
                                                            key={idx} 
                                                            href={src.uri} 
                                                            target="_blank" 
                                                            rel="noopener noreferrer"
                                                            className="flex items-center gap-1 bg-white border border-gray-200 rounded-lg px-2 py-1 text-[9px] text-gray-500 hover:border-[#D4AF37] hover:text-[#D4AF37] transition-all shadow-sm"
                                                        >
                                                            <span className="material-icons text-[10px]">link</span>
                                                            <span className="truncate max-w-[120px]">{src.title}</span>
                                                        </a>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Audio Player (Model Only) */}
                                        {msg.role === 'model' && (
                                            <div className="mt-4 flex items-center gap-3">
                                                <button 
                                                    onClick={() => handlePlayTTS(msg.id, msg.text)}
                                                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-sm ${
                                                        playingId === msg.id 
                                                        ? 'bg-[#D4AF37] text-white' 
                                                        : 'bg-white border border-[#D4AF37] text-[#D4AF37] hover:bg-[#D4AF37] hover:text-white'
                                                    }`}
                                                >
                                                    {loadingAudioId === msg.id ? (
                                                        <span className="material-icons text-lg animate-spin">sync</span>
                                                    ) : (
                                                        <span className="material-icons text-lg ml-0.5">{playingId === msg.id ? 'stop' : 'volume_up'}</span>
                                                    )}
                                                </button>
                                                
                                                {/* Visualizer / Progress */}
                                                <div className="flex-grow h-8 bg-gray-50 rounded-lg border border-gray-200 overflow-hidden relative flex items-center px-2">
                                                    {playingId === msg.id ? (
                                                        <>
                                                            <div className="absolute inset-0 bg-[#D4AF37]/10" style={{ width: `${audioProgress}%`, transition: 'width 0.1s linear' }}></div>
                                                            <div className="flex items-center justify-center w-full gap-0.5 z-10">
                                                                {Array.from({length: 20}).map((_, i) => (
                                                                    <div 
                                                                        key={i} 
                                                                        className="w-1 bg-[#D4AF37] rounded-full animate-pulse"
                                                                        style={{ 
                                                                            height: Math.random() * 16 + 4 + 'px',
                                                                            animationDuration: Math.random() * 0.5 + 0.2 + 's' 
                                                                        }}
                                                                    ></div>
                                                                ))}
                                                            </div>
                                                        </>
                                                    ) : (
                                                        <div className="text-[9px] text-gray-400 font-bold w-full text-center">REPRODUCIR VOZ</div>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    
                                    {/* Tail Decoration */}
                                    <div className={`absolute top-0 w-3 h-3 ${
                                        msg.role === 'user' 
                                        ? '-right-1.5 bg-[#8A6E0A] rotate-45' 
                                        : '-left-1.5 bg-white border-l border-t border-[#D4AF37]/30 rotate-45'
                                    }`}></div>
                                </div>
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* INPUT AREA */}
                    <div className="p-4 bg-white/60 backdrop-blur-xl border-t border-[#D4AF37]/20 relative z-10" onMouseDown={handleInteraction} onTouchStart={handleInteraction}>
                        <div className="relative flex items-center gap-3">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                placeholder="Escribe tu comando..."
                                className="flex-grow bg-white border-2 border-transparent text-gray-800 pl-6 pr-14 py-4 rounded-2xl text-sm font-medium shadow-inner focus:border-[#D4AF37] focus:ring-0 focus:outline-none transition-all placeholder-gray-400"
                            />
                            
                            {/* Mic Button Inside Input */}
                            <button 
                                onClick={handleMic} 
                                className={`absolute right-2 top-1/2 transform -translate-y-1/2 w-10 h-10 flex items-center justify-center transition-all rounded-xl hover:bg-gray-100 ${isRecording ? 'bg-red-50 text-red-600' : 'text-gray-400 hover:text-[#D4AF37]'}`}
                            >
                                <span className={`material-icons ${isRecording ? 'animate-pulse' : ''}`}>{isRecording ? 'fiber_manual_record' : 'mic'}</span>
                            </button>
                        </div>
                        
                        <div className="mt-3 flex justify-end">
                             <button 
                                onClick={() => handleSend()} 
                                disabled={!input.trim()}
                                className="bg-gradient-to-r from-[#D4AF37] to-[#8A6E0A] text-white px-8 py-3 rounded-xl font-bold tracking-wider shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                            >
                                TRANSMITIR <span className="material-icons text-sm">send</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default FloatingChatWidget;

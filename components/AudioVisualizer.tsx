import React, { useEffect, useRef } from 'react';

interface AudioVisualizerProps {
    isActive: boolean;
    mode: 'listening' | 'speaking' | 'idle';
}

const AudioVisualizer: React.FC<AudioVisualizerProps> = ({ isActive, mode }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationId: number;
        let t = 0;

        const render = () => {
            // Resize logic
            canvas.width = canvas.clientWidth;
            canvas.height = canvas.clientHeight;
            const w = canvas.width;
            const h = canvas.height;
            const cx = w / 2;
            const cy = h / 2;

            ctx.clearRect(0, 0, w, h);

            if (!isActive && mode === 'idle') {
                // Idle pulse
                ctx.beginPath();
                ctx.arc(cx, cy, 20 + Math.sin(t * 0.05) * 5, 0, Math.PI * 2);
                ctx.strokeStyle = '#333';
                ctx.lineWidth = 1;
                ctx.stroke();
                
                t += 1;
                animationId = requestAnimationFrame(render);
                return;
            }

            // Active Visualization (Simulated Wave)
            const color = mode === 'listening' ? '#FF3333' : '#00F0FF';
            const baseRadius = 50;
            const bars = 60;
            const step = (Math.PI * 2) / bars;

            for (let i = 0; i < bars; i++) {
                const angle = i * step;
                // Randomized bar length simulated
                const freq = mode === 'listening' ? 0.2 : 0.1;
                const amp = mode === 'listening' ? 40 : 60;
                
                // Perlin-ish noise simulation using sin/cos layers
                const noise = Math.abs(Math.sin(t * freq + i * 0.5) + Math.sin(t * 0.1 + i * 2)) * 0.5;
                const barLen = noise * amp;

                const x1 = cx + Math.cos(angle) * baseRadius;
                const y1 = cy + Math.sin(angle) * baseRadius;
                const x2 = cx + Math.cos(angle) * (baseRadius + barLen);
                const y2 = cy + Math.sin(angle) * (baseRadius + barLen);

                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.strokeStyle = color;
                ctx.lineWidth = 2;
                ctx.lineCap = 'round';
                ctx.shadowBlur = 10;
                ctx.shadowColor = color;
                ctx.stroke();
                ctx.shadowBlur = 0;
            }

            // Inner Ring
            ctx.beginPath();
            ctx.arc(cx, cy, baseRadius - 5, 0, Math.PI * 2);
            ctx.strokeStyle = color;
            ctx.lineWidth = 1;
            ctx.stroke();

            t += 1;
            animationId = requestAnimationFrame(render);
        };

        render();

        return () => cancelAnimationFrame(animationId);
    }, [isActive, mode]);

    return (
        <canvas ref={canvasRef} className="w-full h-full absolute inset-0 pointer-events-none" />
    );
};

export default AudioVisualizer;
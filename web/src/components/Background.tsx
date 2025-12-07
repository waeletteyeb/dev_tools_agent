import React, { useEffect, useRef } from 'react';

/**
 * Interactive Background
 * Creates smooth, wavy gradients that follow mouse movement
 */
export const Background: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
    const animationRef = useRef<number | null>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Set canvas size
        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resize();
        window.addEventListener('resize', resize);

        // Track mouse movement
        const handleMouseMove = (e: MouseEvent) => {
            mouseRef.current.targetX = e.clientX;
            mouseRef.current.targetY = e.clientY;
        };
        window.addEventListener('mousemove', handleMouseMove);

        // Animation loop
        let time = 0;
        const animate = () => {
            time += 0.005;
            const { current: mouse } = mouseRef;

            // Smooth interpolation
            mouse.x += (mouse.targetX - mouse.x) * 0.05;
            mouse.y += (mouse.targetY - mouse.y) * 0.05;

            // Clear canvas
            ctx.fillStyle = '#0a0a0b';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Draw blurred gradient orbs
            const drawOrb = (
                offsetX: number,
                offsetY: number,
                radius: number,
                color: string,
                opacity: number
            ) => {
                const x = (mouse.x * 0.1 + offsetX + Math.sin(time + offsetX * 0.01) * 30);
                const y = (mouse.y * 0.1 + offsetY + Math.cos(time + offsetY * 0.01) * 30);

                const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
                gradient.addColorStop(0, color.replace(')', `, ${opacity})`).replace('rgb', 'rgba'));
                gradient.addColorStop(1, 'transparent');

                ctx.fillStyle = gradient;
                ctx.fillRect(0, 0, canvas.width, canvas.height);
            };

            // Purple orb - top right
            drawOrb(
                canvas.width * 0.7,
                canvas.height * 0.2,
                400,
                'rgb(139, 92, 246)',
                0.15
            );

            // Blue orb - bottom left
            drawOrb(
                canvas.width * 0.2,
                canvas.height * 0.7,
                350,
                'rgb(59, 130, 246)',
                0.1
            );

            // Subtle pink orb - center
            drawOrb(
                canvas.width * 0.5,
                canvas.height * 0.5,
                500,
                'rgb(236, 72, 153)',
                0.05
            );

            animationRef.current = requestAnimationFrame(animate);
        };

        animate();

        return () => {
            window.removeEventListener('resize', resize);
            window.removeEventListener('mousemove', handleMouseMove);
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 pointer-events-none"
            style={{ zIndex: -1 }}
        />
    );
};

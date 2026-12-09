'use client';
import { useEffect, useRef } from 'react';

export default function FallingEffects({ effect = 'petals', density = 24 }: { effect?: string; density?: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !effect || effect === 'none') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    const colors: Record<string, string[]> = {
      petals: ['#E899AA', '#C84B66', '#F6D6DE'],
      cherry_blossom: ['#FFB7C5', '#F48FB1'],
      peach_blossom: ['#FDE68A', '#FBBF24'],
      leaves: ['#4D7C5B', '#84A98C'],
      snow: ['#FFFFFF', '#E2E8F0'],
      sparkles: ['#D4AF37', '#FDE68A'],
      gold_dust: ['#D4AF37', '#FEF08A'],
      hearts: ['#E11D48', '#FB7185'],
    };
    const pal = colors[effect] || colors.petals;
    const count = Math.min(w < 640 ? 14 : 36, Math.max(8, density));
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 4 + Math.random() * 5,
      vy: 0.9 + Math.random() * 1.4,
      vx: (Math.random() - 0.5) * 0.9,
      rot: Math.random() * Math.PI * 2,
      color: pal[Math.floor(Math.random() * pal.length)],
    }));

    let raf = 0;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = 0.84;
      for (const p of particles) {
        p.x += p.vx + Math.sin(p.y * 0.01) * 0.4;
        p.y += p.vy;
        p.rot += 0.02;
        if (p.y > h + 15) { p.y = -15; p.x = Math.random() * w; }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, [effect, density]);

  return <canvas ref={canvasRef} style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 40 }} />;
}

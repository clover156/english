import React, { useEffect, useRef } from 'react';

interface ConfettiBurstProps {
  active: boolean;
  durationMs?: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  color: string;
  shape: 'ribbon' | 'flower' | 'circle' | 'star';
  opacity: number;
  gravity: number;
  drag: number;
  wobble: number;
  wobbleSpeed: number;
}

const COLORS = [
  '#00897B', // brand emerald
  '#10B981', // bright mint
  '#F59E0B', // warm gold
  '#F43F5E', // blossom pink-coral
  '#EC4899', // sakura pink
  '#38BDF8', // fresh sky
  '#A855F7', // celebratory violet
  '#FB923C', // tangerine
];

function drawFlower(ctx: CanvasRenderingContext2D, size: number, color: string) {
  const petals = 5;
  ctx.fillStyle = color;
  for (let i = 0; i < petals; i += 1) {
    const angle = (i * Math.PI * 2) / petals;
    ctx.beginPath();
    ctx.ellipse(
      Math.cos(angle) * size * 0.45,
      Math.sin(angle) * size * 0.45,
      size * 0.42,
      size * 0.28,
      angle,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
  ctx.fillStyle = '#FEF08A';
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.24, 0, Math.PI * 2);
  ctx.fill();
}

function drawStar(ctx: CanvasRenderingContext2D, size: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? size * 0.65 : size * 0.28;
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({
  active,
  durationMs = 2800,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const onResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    window.addEventListener('resize', onResize);

    const particles: Particle[] = [];
    const shapes: Particle['shape'][] = ['ribbon', 'ribbon', 'flower', 'flower', 'circle', 'star'];

    const spawnBurst = (originX: number, originY: number, angleCenter: number, count: number) => {
      for (let i = 0; i < count; i += 1) {
        const spread = (Math.random() - 0.5) * 1.15;
        const angle = angleCenter + spread;
        const speed = 7 + Math.random() * 11;
        particles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2,
          size: 7 + Math.random() * 7,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.22,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          shape: shapes[Math.floor(Math.random() * shapes.length)],
          opacity: 1,
          gravity: 0.24 + Math.random() * 0.1,
          drag: 0.985,
          wobble: Math.random() * Math.PI * 2,
          wobbleSpeed: 0.08 + Math.random() * 0.08,
        });
      }
    };

    // Twin bottom cannons + joyful center-top petal shower
    spawnBurst(width * 0.12, height * 0.85, -Math.PI * 0.36, 42);
    spawnBurst(width * 0.88, height * 0.85, -Math.PI * 0.64, 42);
    spawnBurst(width * 0.5, height * 0.3, -Math.PI * 0.5, 36);

    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, width, height);

      const fadeStart = durationMs * 0.65;
      for (const p of particles) {
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.wobble += p.wobbleSpeed;
        p.x += p.vx + Math.sin(p.wobble) * 0.9;
        p.y += p.vy;
        p.rotation += p.vRot;

        if (elapsed > fadeStart) {
          const fadePct = (elapsed - fadeStart) / (durationMs - fadeStart);
          p.opacity = Math.max(0, 1 - fadePct);
        }

        if (p.opacity <= 0.01 || p.y > height + 40) continue;

        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);

        if (p.shape === 'flower') {
          drawFlower(ctx, p.size, p.color);
        } else if (p.shape === 'star') {
          drawStar(ctx, p.size, p.color);
        } else if (p.shape === 'circle') {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.38, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size * 0.55, -p.size * 0.25, p.size * 1.1, p.size * 0.5);
        }
        ctx.restore();
      }

      if (elapsed < durationMs) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [active, durationMs]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[70] pointer-events-none"
    />
  );
};

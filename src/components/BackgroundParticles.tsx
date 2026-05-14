// ============================================
// PromptForge — تأثير الجسيمات في الخلفية
// ============================================

import { memo, useEffect, useRef, useCallback } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  life: number;
  maxLife: number;
}

const BackgroundParticles = memo(function BackgroundParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animFrameRef = useRef<number>(0);

  const createParticle = useCallback((width: number, height: number): Particle => {
    const edge = Math.floor(Math.random() * 4);
    let x: number, y: number;

    switch (edge) {
      case 0: x = Math.random() * width; y = -10; break;        // top
      case 1: x = width + 10; y = Math.random() * height; break; // right
      case 2: x = Math.random() * width; y = height + 10; break; // bottom
      default: x = -10; y = Math.random() * height; break;       // left
    }

    return {
      x,
      y,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3 - 0.15,
      size: Math.random() * 1.5 + 0.5,
      opacity: Math.random() * 0.4 + 0.1,
      life: 0,
      maxLife: Math.random() * 400 + 200,
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });

    const maxParticles = 50;

    const animate = () => {
      if (!ctx || !canvas) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // إضافة جسيمات جديدة تدريجياً
      if (particlesRef.current.length < maxParticles && Math.random() < 0.3) {
        particlesRef.current.push(createParticle(canvas.width, canvas.height));
      }

      // تحديث ورسم الجسيمات
      particlesRef.current = particlesRef.current.filter((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.life++;

        // تلاشي تدريجي
        const lifeRatio = p.life / p.maxLife;
        const currentOpacity = p.opacity * (1 - lifeRatio);

        // رسم الجسيم بلون ذهبي
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(219, 168, 37, ${currentOpacity})`;
        ctx.fill();

        // رسم خطوط بين الجسيمات القريبة
        for (const other of particlesRef.current) {
          if (other === p) continue;
          const dx = p.x - other.x;
          const dy = p.y - other.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(other.x, other.y);
            ctx.strokeStyle = `rgba(219, 168, 37, ${0.04 * (1 - dist / 120) * (1 - lifeRatio)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }

        // إزالة الجسيمات الميتة أو الخارجة عن الشاشة
        return (
          p.life < p.maxLife &&
          p.x > -50 &&
          p.x < canvas.width + 50 &&
          p.y > -50 &&
          p.y < canvas.height + 50
        );
      });

      animFrameRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animFrameRef.current);
      particlesRef.current = [];
    };
  }, [createParticle]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      aria-hidden="true"
    />
  );
});

export default BackgroundParticles;

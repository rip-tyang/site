function parseCssHex(hex: string): [number, number, number] {
  const clean = hex.trim().replace(/^#/, '');
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  if (clean.length === 6) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  }
  return [140, 74, 82];
}

function getAccentRgb(): [number, number, number] {
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue('--main-color')
    .trim();
  return raw ? parseCssHex(raw) : [140, 74, 82];
}

interface Ripple {
  nx: number;
  ny: number;
  phase: number;
  duration: number;
  maxRadius: number;
  rings: number;
  useAccent: boolean;
}

/**
 * Subtle, slow-moving Zen background for the portfolio right panel:
 * - Drifting drafting-dot lattice (silky sub-pixel glide + gentle breeze sway)
 * - Ultra-faint karesansui-style contour waves
 * - Sparse, slowly breathing concentric water ripples harmonized with --main-color
 */
export function startZenBackground(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches;

  const dotSpacing = 44;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let accent: [number, number, number] = getAccentRgb();
  const ink: [number, number, number] = [44, 42, 40];

  // Observe root style changes so ripples softly adapt when the corner color switches
  const observer = new MutationObserver(() => {
    accent = getAccentRgb();
  });
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['style'],
  });

  // Deterministic, well-spaced ripples across the viewport
  const ripples: Ripple[] = Array.from({ length: 7 }, (_, i) => ({
    nx: ((i * 0.37 + 0.14) % 0.84) + 0.08,
    ny: ((i * 0.29 + 0.11) % 0.82) + 0.09,
    phase: i * 3.7,
    duration: 15 + (i % 4) * 3.5,
    maxRadius: 110 + (i % 3) * 48,
    rings: i % 2 === 0 ? 3 : 2,
    useAccent: i % 2 === 0,
  }));

  function resize(): void {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });

  function draw(timeMs: number): void {
    const t = reducedMotion ? 4.2 : timeMs * 0.001;
    ctx!.clearRect(0, 0, width, height);

    const [ar, ag, ab] = accent;
    const [ir, ig, ib] = ink;

    // 1. Gentle drifting drafting-dot lattice
    const driftX = t * 3.2 + Math.sin(t * 0.18) * 14;
    const driftY = t * 2.1 + Math.cos(t * 0.15) * 10;
    const ox = ((driftX % dotSpacing) + dotSpacing) % dotSpacing;
    const oy = ((driftY % dotSpacing) + dotSpacing) % dotSpacing;

    ctx!.fillStyle = `rgba(${ir}, ${ig}, ${ib}, 0.075)`;
    for (let x = ox - dotSpacing; x < width + dotSpacing; x += dotSpacing) {
      for (let y = oy - dotSpacing; y < height + dotSpacing; y += dotSpacing) {
        ctx!.beginPath();
        ctx!.arc(x, y, 0.9, 0, Math.PI * 2);
        ctx!.fill();
      }
    }

    // 2. Ultra-faint karesansui contour waves gliding lazily
    ctx!.lineWidth = 1;
    for (let w = 0; w < 3; w++) {
      const baseY = height * (0.24 + w * 0.27);
      const amp = 18 + w * 7;
      const freq = 0.0028 + w * 0.0006;
      const speed = 0.14 + w * 0.04;
      const [cr, cg, cb] = w === 1 ? accent : ink;
      ctx!.strokeStyle = `rgba(${cr}, ${cg}, ${cb}, ${w === 1 ? 0.05 : 0.035})`;
      ctx!.beginPath();
      for (let x = 0; x <= width; x += 24) {
        const y =
          baseY +
          Math.sin(x * freq + t * speed + w * 1.9) * amp +
          Math.cos(x * freq * 0.55 - t * speed * 0.6) * (amp * 0.45);
        if (x === 0) ctx!.moveTo(x, y);
        else ctx!.lineTo(x, y);
      }
      ctx!.stroke();
    }

    // 3. Slowly breathing concentric water ripples
    for (const r of ripples) {
      const cycle = ((t + r.phase) % r.duration) / r.duration;
      // Smooth fade-in then long gentle fade-out
      const envelope = Math.sin(cycle * Math.PI);
      const cx = r.nx * width + Math.sin(t * 0.12 + r.phase) * 18;
      const cy = r.ny * height + Math.cos(t * 0.1 + r.phase) * 14;
      const [cr, cg, cb] = r.useAccent ? [ar, ag, ab] : [ir, ig, ib];

      for (let k = 0; k < r.rings; k++) {
        const ringProgress = cycle - k * 0.12;
        if (ringProgress <= 0 || ringProgress >= 1) continue;
        const radius = 10 + ringProgress * r.maxRadius;
        const ringFade = Math.sin(ringProgress * Math.PI) * envelope;
        const alpha = ringFade * (r.useAccent ? 0.11 : 0.07) * (1 - k * 0.22);
        ctx!.strokeStyle = `rgba(${cr}, ${cg}, ${cb}, ${alpha.toFixed(4)})`;
        ctx!.lineWidth = 1;
        ctx!.beginPath();
        ctx!.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx!.stroke();
      }
    }

    if (!reducedMotion) {
      window.requestAnimationFrame(draw);
    }
  }

  window.requestAnimationFrame(draw);
}

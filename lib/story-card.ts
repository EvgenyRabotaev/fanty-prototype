'use client';

export interface StoryCardOptions {
  eyebrow: string;
  title: string;
  subtitle: string;
  namesLine?: string;
  badgeText: string;
  metricLabel: string;
  metricValue: string;
  tags: string[];
  footerNote: string;
  palette: 'valentine' | 'quiz-magnetic' | 'quiz-explorers' | 'quiz-cozy' | 'quiz-spark' | 'aviasales';
}

const PALETTES: Record<
  StoryCardOptions['palette'],
  { bg1: string; bg2: string; bg3: string; accent: string; glow: string; pillBg: string }
> = {
  valentine: {
    bg1: '#160912',
    bg2: '#3b1024',
    bg3: '#190b18',
    accent: '#f46b8e',
    glow: 'rgba(244, 107, 142, 0.32)',
    pillBg: 'rgba(244, 107, 142, 0.18)',
  },
  'quiz-magnetic': {
    bg1: '#120b1c',
    bg2: '#351531',
    bg3: '#140c1a',
    accent: '#f472b6',
    glow: 'rgba(244, 114, 182, 0.3)',
    pillBg: 'rgba(244, 114, 182, 0.18)',
  },
  'quiz-explorers': {
    bg1: '#0b1020',
    bg2: '#1f1640',
    bg3: '#0f0c1d',
    accent: '#a78bfa',
    glow: 'rgba(167, 139, 250, 0.3)',
    pillBg: 'rgba(167, 139, 250, 0.18)',
  },
  'quiz-cozy': {
    bg1: '#1a110d',
    bg2: '#3d2219',
    bg3: '#191014',
    accent: '#f59e0b',
    glow: 'rgba(245, 158, 11, 0.28)',
    pillBg: 'rgba(245, 158, 11, 0.18)',
  },
  aviasales: {
    bg1: '#07142b',
    bg2: '#0f2b5c',
    bg3: '#180d29',
    accent: '#ff7a18',
    glow: 'rgba(12, 115, 254, 0.36)',
    pillBg: 'rgba(255, 122, 24, 0.22)',
  },
  'quiz-spark': {
    bg1: '#1a0b14',
    bg2: '#461529',
    bg3: '#120a18',
    accent: '#fb7185',
    glow: 'rgba(251, 113, 133, 0.32)',
    pillBg: 'rgba(251, 113, 133, 0.18)',
  },
};

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
      if (lines.length >= maxLines) break;
    } else {
      line = test;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  return lines;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

const JOST_STYLESHEET = 'https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600;700&display=swap';

async function loadStoryFonts(text: string): Promise<void> {
  if (!document.fonts) return;

  async function ensureStylesheet() {
    const hasJost = Array.from(document.fonts).some(
      (f) => f.family.replace(/["']/g, '') === 'Jost'
    );
    if (hasJost) return;
    let link = document.querySelector<HTMLLinkElement>('link[data-story-font="jost"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = JOST_STYLESHEET;
      link.dataset.storyFont = 'jost';
      document.head.appendChild(link);
    }
    if (link.sheet) return;
    const pending = link;
    await new Promise<void>((resolve) => {
      const timer = window.setTimeout(() => resolve(), 5000);
      const done = () => {
        window.clearTimeout(timer);
        resolve();
      };
      pending.addEventListener('load', done, { once: true });
      pending.addEventListener('error', done, { once: true });
    });
  }

  try {
    await ensureStylesheet();
    await Promise.all(
      [400, 500, 600, 700].map((weight) =>
        document.fonts.load(String(weight) + " 32px \"Jost\"", 'YesYes АБВ абв ' + text)
      )
    );
    await document.fonts.ready;
  } catch {
    // Render with fallback fonts if the web font is unavailable.
  }
}

export async function renderStoryCardDataUrl(opts: StoryCardOptions): Promise<string> {
  const text = [
    opts.eyebrow, opts.eyebrow.toUpperCase(), opts.title, opts.subtitle,
    opts.namesLine || '', opts.badgeText, opts.metricLabel,
    opts.metricLabel.toUpperCase(), opts.metricValue, ...opts.tags, opts.footerNote,
  ].join(' ');
  await loadStoryFonts(text);
  return drawStoryCardDataUrl(opts);
}

function drawStoryCardDataUrl(opts: StoryCardOptions): string {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const p = PALETTES[opts.palette];

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, p.bg1);
  bg.addColorStop(0.5, p.bg2);
  bg.addColorStop(1, p.bg3);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Soft ambient glows
  const g1 = ctx.createRadialGradient(220, 360, 20, 220, 360, 520);
  g1.addColorStop(0, p.glow);
  g1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, W, H);

  const g2 = ctx.createRadialGradient(860, 1480, 20, 860, 1480, 560);
  g2.addColorStop(0, p.glow);
  g2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, W, H);

  // Subtle decorative border frame
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 2;
  roundRect(ctx, 56, 56, W - 112, H - 112, 48);
  ctx.stroke();

  // Brand top pill
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  roundRect(ctx, 360, 128, 360, 68, 34);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 28px "Jost", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('YESYES · 18+ COUPLES', W / 2, 172);

  // Eyebrow
  ctx.fillStyle = p.accent;
  ctx.font = '700 30px "Jost", system-ui, sans-serif';
  ctx.fillText(opts.eyebrow.toUpperCase(), W / 2, 310);

  // Names line
  if (opts.namesLine) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.font = '600 44px "Jost", system-ui, sans-serif';
    ctx.fillText(opts.namesLine, W / 2, 392);
  }

  // Main glass card
  ctx.fillStyle = 'rgba(255, 255, 255, 0.055)';
  roundRect(ctx, 108, 460, W - 216, 980, 44);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Metric circle / badge
  ctx.fillStyle = p.pillBg;
  roundRect(ctx, 290, 520, 500, 150, 32);
  ctx.fill();
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.font = '600 24px "Jost", system-ui, sans-serif';
  ctx.fillText(opts.metricLabel.toUpperCase(), W / 2, 572);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 66px "Jost", system-ui, sans-serif';
  ctx.fillText(opts.metricValue, W / 2, 646);

  // Title
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 72px "Jost", system-ui, sans-serif';
  const titleLines = wrapText(ctx, opts.title, W - 300, 3);
  let y = 780;
  for (const l of titleLines) {
    ctx.fillText(l, W / 2, y);
    y += 84;
  }

  // Subtitle
  ctx.fillStyle = 'rgba(241, 236, 245, 0.85)';
  ctx.font = '400 34px "Jost", system-ui, sans-serif';
  const subLines = wrapText(ctx, opts.subtitle, W - 320, 4);
  y += 26;
  for (const l of subLines) {
    ctx.fillText(l, W / 2, y);
    y += 50;
  }

  // Tags row
  const tagY = 1230;
  const shownTags = opts.tags.slice(0, 3);
  ctx.font = '600 26px "Jost", system-ui, sans-serif';
  const widths = shownTags.map((t) => Math.max(180, ctx.measureText(t).width + 52));
  const totalW = widths.reduce((a, b) => a + b, 0) + (shownTags.length - 1) * 18;
  let tx = (W - totalW) / 2;
  shownTags.forEach((tag, i) => {
    const tw = widths[i];
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    roundRect(ctx, tx, tagY, tw, 64, 32);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#f8f5fa';
    ctx.fillText(tag, tx + tw / 2, tagY + 41);
    tx += tw + 18;
  });

  // Badge pill inside bottom of card
  ctx.fillStyle = p.accent;
  ctx.font = '700 26px "Jost", system-ui, sans-serif';
  ctx.fillText(opts.badgeText, W / 2, 1372);

  // Footer CTA
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.font = '500 30px "Jost", system-ui, sans-serif';
  ctx.fillText(opts.footerNote, W / 2, 1620);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 42px "Jost", system-ui, sans-serif';
  ctx.fillText('yesyesgame.app', W / 2, 1692);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.font = '500 24px "Jost", system-ui, sans-serif';
  ctx.fillText('NO SPOILERS · PRIVATE BY DESIGN', W / 2, 1756);

  return canvas.toDataURL('image/png');
}

export function downloadDataUrl(dataUrl: string, filename: string) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

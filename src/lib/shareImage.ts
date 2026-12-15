// Slike za Instagram (1080 × 1350) iz rezultata: jedna utakmica ili svi rezultati dana.
// Crta se u pregledniku (canvas), s grbovima klubova, logom Cataleye i sponzorima.
import { assetUrl } from '../data/source';
import { matchOutcome } from './advancement';
import { localDate } from './time';
import type { Match, Snapshot, Sponsor } from './types';
import { fieldName, matchPhase, sideLabel } from './view';

export const W = 1080;
export const H = 1350;
const DISPLAY = '"Barlow Condensed", "Arial Narrow", sans-serif';
const TEXT = 'Inter, system-ui, sans-serif';
const YELLOW = '#FFD84A';
const ROWS_PER_IMAGE = 7;

const imgCache = new Map<string, Promise<HTMLImageElement | null>>();
function loadImage(url: string | null | undefined): Promise<HTMLImageElement | null> {
  if (!url) return Promise.resolve(null);
  let p = imgCache.get(url);
  if (!p) {
    p = new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = url;
    });
    imgCache.set(url, p);
  }
  return p;
}

async function fontsReady() {
  await Promise.all([
    document.fonts.load(`700 100px ${DISPLAY}`),
    document.fonts.load(`600 30px ${TEXT}`),
    document.fonts.load(`700 30px ${TEXT}`),
    document.fonts.load(`500 30px ${TEXT}`),
  ]).catch(() => undefined);
}

function crestUrl(s: Snapshot, teamId: string | null): string | null {
  const team = s.teams.find((t) => t.id === teamId);
  const club = team?.club_id ? s.clubs.find((c) => c.id === team.club_id) : undefined;
  return assetUrl(team?.logo_path ?? club?.logo_path ?? null);
}

function initials(name: string): string {
  const words = name.replace(/^(NK|HNK|NŠK|ŠNK|GNK|RNK|ŠN)\s+/i, '').split(/\s+/).filter(Boolean);
  return (words.length > 1 ? words[0][0] + words[1][0] : words[0]?.slice(0, 2) ?? '?').toUpperCase();
}

/** Tekst koji stane u širinu: smanjuje veličinu do najmanje `min`. */
function fit(ctx: CanvasRenderingContext2D, text: string, maxW: number, size: number, weight: string, family: string, min = 18): number {
  let s = size;
  ctx.font = `${weight} ${s}px ${family}`;
  while (ctx.measureText(text).width > maxW && s > min) { s -= 2; ctx.font = `${weight} ${s}px ${family}`; }
  return s;
}

/** Prelamanje u najviše `lines` redaka. */
function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number, lines = 2): string[] {
  const words = text.split(/\s+/);
  const out: string[] = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(t).width <= maxW || !cur) cur = t;
    else { out.push(cur); cur = w; }
  }
  if (cur) out.push(cur);
  if (out.length > lines) { const keep = out.slice(0, lines); keep[lines - 1] += '…'; return keep; }
  return out;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

async function drawCrest(ctx: CanvasRenderingContext2D, s: Snapshot, teamId: string | null, name: string, cx: number, cy: number, size: number) {
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.arc(cx, cy, size / 2, 0, Math.PI * 2); ctx.fill();
  const img = await loadImage(crestUrl(s, teamId));
  if (img) {
    const box = size * 0.74;
    const k = Math.min(box / img.width, box / img.height);
    const w = img.width * k, h = img.height * k;
    ctx.drawImage(img, cx - w / 2, cy - h / 2, w, h);
  } else {
    ctx.fillStyle = '#123F27';
    ctx.font = `700 ${Math.round(size * 0.34)}px ${DISPLAY}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(initials(name), cx, cy + size * 0.02);
  }
  ctx.restore();
}

interface Frame { kicker: string; title: string; subtitle: string; badge?: string }

async function drawFrame(ctx: CanvasRenderingContext2D, f: Frame, sponsors: Sponsor[]) {
  // Podloga: tamnozelena s blagim linijama terena.
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0B2F1D'); g.addColorStop(1, '#155233');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(W / 2, 690, 230, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 690); ctx.lineTo(W, 690); ctx.stroke();
  ctx.strokeRect(-4, 380, 260, 620); ctx.strokeRect(W - 256, 380, 260, 620);
  ctx.restore();

  // Logo i natpis.
  ctx.fillStyle = '#FFFFFF'; roundRect(ctx, 64, 60, 96, 96, 22); ctx.fill();
  const logo = await loadImage('/logo.svg');
  if (logo) ctx.drawImage(logo, 72, 68, 80, 80);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#FFFFFF'; ctx.font = `700 46px ${DISPLAY}`;
  ctx.fillText('CATALEYA CUP', 184, 104);
  ctx.fillStyle = YELLOW; ctx.font = `600 24px ${TEXT}`;
  ctx.fillText(f.kicker.toUpperCase(), 186, 140);
  if (f.badge) {
    ctx.font = `700 30px ${TEXT}`;
    const bw = ctx.measureText(f.badge).width + 48;
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3; roundRect(ctx, W - 64 - bw, 74, bw, 64, 16); ctx.stroke();
    ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.fillText(f.badge, W - 64 - bw / 2, 117);
  }

  // Naslov.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  const ts = fit(ctx, f.title.toUpperCase(), W - 128, 150, '700', DISPLAY, 70);
  ctx.font = `700 ${ts}px ${DISPLAY}`;
  ctx.fillText(f.title.toUpperCase(), W / 2, 300);
  ctx.fillStyle = YELLOW;
  ctx.font = `600 28px ${TEXT}`;
  ctx.fillText(f.subtitle.toUpperCase().split('').join(' '), W / 2, 352);

  // Dno: crta u bojama cvijeta i partneri.
  const band = 150;
  const rg = ctx.createLinearGradient(0, 0, W, 0);
  rg.addColorStop(0, '#FF4FA3'); rg.addColorStop(0.5, '#A45BE0'); rg.addColorStop(1, '#46D3F0');
  ctx.fillStyle = rg; ctx.fillRect(0, H - band - 8, W, 8);
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, H - band, W, band);
  ctx.fillStyle = '#50665B'; ctx.textAlign = 'left'; ctx.font = `700 22px ${TEXT}`;
  ctx.fillText('PARTNERI', 64, H - band / 2 + 8);
  const logos = sponsors.slice(0, 4);
  const slotW = 170, gap = 20; let x = 210;
  for (const sp of logos) {
    const img = await loadImage(assetUrl(sp.logo_path));
    if (img) {
      const k = Math.min(slotW / img.width, 84 / img.height);
      const w = img.width * k, h = img.height * k;
      ctx.drawImage(img, x + (slotW - w) / 2, H - band / 2 - h / 2, w, h);
    } else {
      ctx.fillStyle = '#102D22'; ctx.font = `700 24px ${TEXT}`; ctx.textAlign = 'center';
      ctx.fillText(sp.name, x + slotW / 2, H - band / 2 + 8); ctx.textAlign = 'left';
    }
    x += slotW + gap;
  }
  ctx.fillStyle = '#17653E'; ctx.textAlign = 'right'; ctx.font = `700 22px ${TEXT}`;
  ctx.fillText('cataleya.klubapp.hr', W - 48, H - 26);
}

/** Ispod „CATALEYA CUP”: ostatak naziva turnira (npr. „Indoor Cup 2027”). */
function kickerOf(s: Snapshot): string {
  return s.tournament.name.replace(/^cataleya\s*(cup)?\s*/i, '').trim() || s.tournament.name;
}

function categoryName(s: Snapshot, m: Match): string {
  const c = s.categories.find((x) => x.id === m.category_id);
  return c ? (c.birth_year && /^\d{4}\.?$/.test(c.name.trim()) ? `${c.name} godište` : c.name) : '';
}

function dayLabel(iso: string, tz: string): string {
  return new Intl.DateTimeFormat('hr-HR', { weekday: 'long', day: 'numeric', month: 'numeric', timeZone: tz }).format(new Date(iso));
}

function timeLabel(iso: string, tz: string): string {
  return new Intl.DateTimeFormat('hr-HR', { hour: '2-digit', minute: '2-digit', timeZone: tz }).format(new Date(iso));
}

function newCanvas(): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  return [c, c.getContext('2d')!];
}

function toBlob(c: HTMLCanvasElement): Promise<Blob> {
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Slika nije napravljena.'))), 'image/png'));
}

/** Slika jedne utakmice (rezultat, grbovi; za finale i pobjednik). */
export async function matchImage(s: Snapshot, m: Match, sponsors: Sponsor[]): Promise<Blob> {
  await fontsReady();
  const [c, ctx] = newCanvas();
  const tz = s.tournament.timezone || 'Europe/Zagreb';
  const phase = matchPhase(s, m);
  const final = m.stage === 'final';
  await drawFrame(ctx, {
    kicker: kickerOf(s),
    title: final ? 'Finale' : m.stage === 'group' ? 'Rezultat' : phase,
    subtitle: [categoryName(s, m), m.stage === 'group' ? phase : null].filter(Boolean).join(' · '),
    badge: m.status === 'live' ? 'UŽIVO' : undefined,
  }, sponsors);

  const home = sideLabel(s, m, 'home');
  const away = sideLabel(s, m, 'away');
  const cy = 610;
  await drawCrest(ctx, s, m.home_team_id, home.name, 250, cy, 250);
  await drawCrest(ctx, s, m.away_team_id, away.name, W - 250, cy, 250);

  // Rezultat.
  const scored = m.home_score != null && m.away_score != null;
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = YELLOW; ctx.font = `700 200px ${DISPLAY}`;
  ctx.fillText(scored ? `${m.home_score}:${m.away_score}` : '–:–', W / 2, cy + 70);
  if (m.home_penalties != null && m.away_penalties != null) {
    ctx.fillStyle = '#FFFFFF'; ctx.font = `700 40px ${DISPLAY}`;
    ctx.fillText(`PENALI ${m.home_penalties}:${m.away_penalties}`, W / 2, cy + 130);
  }

  // Imena ispod grbova.
  ctx.fillStyle = '#FFFFFF';
  for (const [label, x] of [[home.name, 250], [away.name, W - 250]] as const) {
    ctx.font = `700 36px ${TEXT}`;
    wrap(ctx, label.toUpperCase(), 380).forEach((line, i) => ctx.fillText(line, x, cy + 190 + i * 44));
  }

  // Pobjednik (finale) ili termin.
  const o = matchOutcome(m);
  let y = 1000;
  if (final && o) {
    const winner = s.teams.find((t) => t.id === o.winner)?.name ?? '';
    const text = `POBJEDNIK: ${winner.toUpperCase()}`;
    ctx.font = `700 34px ${TEXT}`;
    const bw = Math.min(W - 128, ctx.measureText(text).width + 80);
    ctx.fillStyle = YELLOW; roundRect(ctx, W / 2 - bw / 2, y - 50, bw, 76, 18); ctx.fill();
    ctx.fillStyle = '#0B2F1D'; fit(ctx, text, bw - 60, 34, '700', TEXT, 20); ctx.fillText(text, W / 2, y);
    y += 80;
  }
  if (m.starts_at) {
    ctx.fillStyle = 'rgba(255,255,255,0.78)'; ctx.font = `500 30px ${TEXT}`;
    const parts = [dayLabel(m.starts_at, tz), timeLabel(m.starts_at, tz), fieldName(s, m.field_id)].filter(Boolean);
    ctx.fillText(parts.join(' · '), W / 2, y + 40);
  }
  return toBlob(c);
}

/** Rezultati dana: popis utakmica, po 7 na sliku (karusel). */
export async function dayImages(s: Snapshot, matches: Match[], title: string, subtitle: string, sponsors: Sponsor[]): Promise<Blob[]> {
  await fontsReady();
  const tz = s.tournament.timezone || 'Europe/Zagreb';
  const pages: Match[][] = [];
  for (let i = 0; i < matches.length; i += ROWS_PER_IMAGE) pages.push(matches.slice(i, i + ROWS_PER_IMAGE));
  const out: Blob[] = [];
  for (const [pi, page] of pages.entries()) {
    const [c, ctx] = newCanvas();
    await drawFrame(ctx, {
      kicker: kickerOf(s), title, subtitle,
      badge: pages.length > 1 ? `${pi + 1}/${pages.length}` : undefined,
    }, sponsors);
    let y = 410;
    const rowH = 108;
    for (const m of page) {
      const home = sideLabel(s, m, 'home'), away = sideLabel(s, m, 'away');
      ctx.fillStyle = 'rgba(255,255,255,0.07)'; roundRect(ctx, 48, y, W - 96, rowH - 12, 18); ctx.fill();
      const mid = y + (rowH - 12) / 2;
      // vrijeme i oznaka
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillStyle = YELLOW; ctx.font = `700 26px ${DISPLAY}`;
      ctx.fillText(m.starts_at ? timeLabel(m.starts_at, tz) : '', 68, mid - 14);
      ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.font = `600 18px ${TEXT}`;
      const tag = m.code ?? (categoryName(s, m).replace(' godište', '') || '');
      ctx.fillText(tag, 68, mid + 18);
      // domaćin (desno poravnat), rezultat, gost
      await drawCrest(ctx, s, m.home_team_id, home.name, 470, mid, 62);
      await drawCrest(ctx, s, m.away_team_id, away.name, 690, mid, 62);
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'right'; fit(ctx, home.name, 270, 28, '700', TEXT, 18); ctx.fillText(home.name, 426, mid);
      ctx.textAlign = 'left'; fit(ctx, away.name, 290, 28, '700', TEXT, 18); ctx.fillText(away.name, 734, mid);
      ctx.fillStyle = YELLOW; ctx.textAlign = 'center'; ctx.font = `700 54px ${DISPLAY}`;
      const scored = m.home_score != null && m.away_score != null;
      ctx.fillText(scored ? `${m.home_score}:${m.away_score}` : '–', 580, mid + 4);
      if (m.home_penalties != null && m.away_penalties != null) {
        ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.font = `600 16px ${TEXT}`;
        ctx.fillText(`pen ${m.home_penalties}:${m.away_penalties}`, 580, mid + 36);
      }
      y += rowH;
    }
    out.push(await toBlob(c));
  }
  return out;
}

/** Datumi (YYYY-MM-DD, u zoni turnira) na koje ima utakmica. */
export function matchDays(s: Snapshot): string[] {
  const tz = s.tournament.timezone || 'Europe/Zagreb';
  return [...new Set(s.matches.filter((m) => m.starts_at).map((m) => localDate(m.starts_at!, tz)))].sort();
}

/** Podijeli sliku (mobitel) ili je spremi (računalo). */
export async function shareOrSave(blob: Blob, name: string): Promise<'shared' | 'saved'> {
  const file = new File([blob], name, { type: 'image/png' });
  const nav = navigator as Navigator & { canShare?: (d: { files: File[] }) => boolean };
  if (nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file] });
      return 'shared';
    } catch (e) {
      if ((e as Error)?.name === 'AbortError') return 'shared';
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return 'saved';
}

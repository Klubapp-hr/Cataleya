import { useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { assetUrl, source } from '../data/source';
import type { Club } from '../lib/types';
import { useOrgSession } from '../data/follow';
import { isNativeApp } from '../lib/native';
import { isStandalone, pushSupport, readPrefs } from '../lib/push';
import { SERIES } from '../lib/series';
import { InstallBanner } from './ChromeGate';
import { SponsorBar } from './SponsorStrip';
import { Icon, TeamBadge } from './ui';

/** Okvir za stranice Cataleya Cupa izvan jednog turnira (početna, vijesti, klubovi, organizacija…). */
export function HubLayout() {
  const org = useOrgSession();
  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col">
      {source.mode === 'demo' && (
        <div className="bg-bloom-violet/90 px-4 py-1 text-center text-[11px] font-bold uppercase tracking-wider">
          Demo · podaci su samo na ovom uređaju
        </div>
      )}
      <InstallBanner />
      <header className="app-header sticky top-0 z-20 border-b border-line bg-pitch-950/85 px-4 pb-3 pt-[calc(env(safe-area-inset-top)+0.75rem)] backdrop-blur-md">
        <div className="flex items-center gap-3">
          <NavLink to="/" className="flex min-w-0 items-center gap-3">
            <img src="/logo.svg" alt="" className="size-11 drop-shadow-[0_0_12px_rgb(255_255_255_/_0.22)]" />
            <div className="min-w-0 leading-none">
              <div className="heading truncate text-[19px]">Cataleya Cup</div>
              <div className="mt-1 truncate text-[11px] font-semibold tracking-[0.18em] text-white/60 uppercase">Službena aplikacija</div>
            </div>
          </NavLink>
          {org && (
            <NavLink to="/organizacija" aria-label="Organizacija" className="ml-auto grid size-10 shrink-0 place-items-center rounded-full bg-white/15 ring-1 ring-white/30">
              <Icon name="edit" className="size-5" />
            </NavLink>
          )}
        </div>
      </header>
      <main className="flex-1 px-4 pb-36 pt-3">
        <Outlet />
      </main>
      <HubNav />
      <Welcome />
    </div>
  );
}

/** Donji izbornik: početna, tri turnira godišnje i sve ostalo. */
function HubNav() {
  const { pathname } = useLocation();
  const items = [
    { to: '/', icon: 'home', label: 'Početna', end: true },
    ...SERIES.map((s) => ({ to: `/turnir/${s.key}`, icon: s.icon, label: s.label, end: false })),
    { to: '/vise', icon: 'grid', label: 'Više', end: false },
  ];
  const moreActive = !['/', ...SERIES.map((s) => `/turnir/${s.key}`)].includes(pathname);
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 bg-paper pb-[env(safe-area-inset-bottom)]">
      <SponsorBar />
      <div className="mx-auto grid max-w-xl grid-cols-5 border-t border-line">
        {items.map((it) => (
          <NavLink
            key={it.to}
            to={it.to}
            end={it.end}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 pb-2.5 pt-2 text-[12px] font-semibold transition ${(it.to === '/vise' ? moreActive : isActive) ? 'text-brand-soft' : 'text-muted'}`
            }
          >
            <Icon name={it.icon} className="size-[22px]" />
            {it.label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

const WELCOME_KEY = 'cataleya.welcome.v1';

function seenWelcome(): boolean {
  try {
    return localStorage.getItem(WELCOME_KEY) === '1';
  } catch {
    return true;
  }
}

/**
 * Prvo otvaranje s početnog zaslona (ili iz trgovine): poziv da uključi obavijesti.
 * U pregledniku na mobitelu umjesto toga stoje ChromeGate i traka „Dodaj na početni zaslon”.
 */
function Welcome() {
  const [open, setOpen] = useState(() => !seenWelcome());
  const installed = isStandalone() || isNativeApp();
  const push = pushSupport();
  if (!open || !installed || push === 'unsupported' || readPrefs().enabled) return null;
  const close = () => {
    try {
      localStorage.setItem(WELCOME_KEY, '1');
    } catch {
      // bez pohrane: pokaže se opet idući put
    }
    setOpen(false);
  };
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-sm" onClick={close}>
      <div
        role="dialog"
        aria-label="Dobro došli"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-t-3xl border-t border-line bg-pitch-900 px-5 pb-[calc(env(safe-area-inset-bottom)+20px)] pt-5 text-center"
      >
        <img src="/logo.svg" alt="" className="mx-auto size-16" />
        <h2 className="heading mt-2 text-xl">Dobro došli</h2>
        <p className="mt-2 text-[14px] leading-relaxed text-white/80">
          Raspored, rezultati uživo, tablice i obavijesti za sve turnire Cataleya Cupa.
        </p>
        <div className="card mt-4 flex items-center gap-3 p-3 text-left text-[14px]">
          <Icon name="bell" className="size-6 shrink-0 text-brand-soft" />
          <span><b>Obavijest za svaki gol</b><span className="block text-[12px] text-white/65">Označi svoj klub zvjezdicom i uključi obavijesti.</span></span>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <button type="button" onClick={close} className="min-h-11 rounded-xl bg-white/10 px-4 text-sm font-extrabold ring-1 ring-white/15">Kasnije</button>
          <Link to="/obavijesti" onClick={close} className="grid min-h-11 place-items-center rounded-xl bg-brand px-4 text-sm font-extrabold text-white">Uključi</Link>
        </div>
      </div>
    </div>
  );
}

export function ClubBadge({ club, name, size = 'size-8' }: { club?: Pick<Club, 'logo_path' | 'name'> | null; name?: string; size?: string }) {
  const logo = assetUrl(club?.logo_path);
  if (logo) return <img src={logo} alt="" className={`${size} shrink-0 rounded-full bg-paper object-contain p-0.5 ring-1 ring-line`} />;
  return <TeamBadge name={club?.name ?? name ?? '?'} size={size} />;
}

export function PageTitle({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="mb-1 mt-2">
      <h1 className="heading text-xl">{children}</h1>
      {sub && <p className="mt-1 text-[13px] text-white/60">{sub}</p>}
    </div>
  );
}

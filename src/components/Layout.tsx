import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useTournament } from '../data/TournamentContext';
import { source } from '../data/source';
import { InstallBanner } from './ChromeGate';
import { SponsorBar } from './SponsorStrip';
import { Emblem, Icon } from './ui';

export function Layout() {
  const { snap, session } = useTournament();
  const base = `/t/${snap.tournament.slug}`;
  const { pathname } = useLocation();
  const staff = pathname.startsWith(`${base}/admin`) || pathname.startsWith(`${base}/zapisnik`);

  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col">
      {source.mode === 'demo' && (
        <div className="bg-bloom-violet/90 px-4 py-1 text-center text-[11px] font-bold uppercase tracking-wider">
          Demo · podaci su samo na ovom uređaju
        </div>
      )}
      <InstallBanner />
      <div className="sticky top-0 z-20">
        <header className="app-header px-3 pb-3 pt-[calc(env(safe-area-inset-top)+0.75rem)]">
          <div className="flex items-center gap-2.5">
            <NavLink to="/" aria-label="Svi turniri Cataleya Cupa" className="grid size-8 shrink-0 place-items-center rounded-full">
              <Icon name="back" className="size-6" />
            </NavLink>
            <NavLink to={base} className="flex min-w-0 flex-1 items-center gap-2.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-paper">
                <Emblem className="size-8" />
              </span>
              <span className="heading line-clamp-2 text-[22px] leading-6">{snap.tournament.name}</span>
            </NavLink>
            {session ? (
              <NavLink
                to={session.role !== 'field' ? `${base}/admin` : `${base}/zapisnik`}
                aria-label={session.role !== 'field' ? 'Uređivanje' : 'Zapisnik'}
                className="grid size-10 shrink-0 place-items-center rounded-full bg-white/15 ring-1 ring-white/30"
              >
                <Icon name={session.role !== 'field' ? 'edit' : 'whistle'} className="size-5" />
              </NavLink>
            ) : null}
          </div>
        </header>
        {!staff && <CategoryPicker />}
      </div>

      <main className="flex-1 px-4 pb-36 pt-3">
        <Outlet />
      </main>

      {!staff && <BottomNav base={base} />}
    </div>
  );
}

function CategoryPicker() {
  const { snap, categoryId, setCategoryId } = useTournament();
  const cats = [...snap.categories].sort((a, b) => a.sort_order - b.sort_order);
  if (!cats.length) return null;
  return (
    <nav aria-label="Godišta" className="no-scrollbar flex overflow-x-auto border-b border-line bg-paper px-2">
      {cats.map((c) => {
        const on = c.id === categoryId;
        return (
          <button
            key={c.id}
            type="button"
            onClick={() => setCategoryId(c.id)}
            aria-pressed={on}
            className={`flex min-w-[72px] flex-1 flex-col items-center gap-2 pt-3 text-[17px] font-bold ${on ? 'text-brand-soft' : 'text-muted'}`}
          >
            <span className="whitespace-nowrap px-2">{c.name}</span>
            <span className={`h-[3px] w-14 rounded-full ${on ? 'bg-brand-soft' : 'bg-transparent'}`} />
          </button>
        );
      })}
    </nav>
  );
}

function BottomNav({ base }: { base: string }) {
  const items = [
    { to: base, icon: 'home', label: 'Turnir', end: true },
    { to: `${base}/raspored`, icon: 'calendar', label: 'Raspored' },
    { to: `${base}/tablice`, icon: 'table', label: 'Tablice' },
    { to: `${base}/zdrijeb`, icon: 'bracket', label: 'Ždrijeb' },
    { to: `${base}/moje`, icon: 'star', label: 'Moje' },
  ];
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
              `flex flex-col items-center gap-1 pb-2.5 pt-2 text-[12px] font-semibold transition ${isActive ? 'text-brand-soft' : 'text-muted'}`
            }
          >
            {({ isActive }) => (
              <>
                <Icon name={isActive && it.icon === 'star' ? 'star-fill' : it.icon} className="size-[22px]" />
                {it.label}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

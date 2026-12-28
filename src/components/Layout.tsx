import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useTournament } from '../data/TournamentContext';
import { source } from '../data/source';
import { SponsorBar } from './SponsorStrip';
import { Emblem, Icon } from './ui';

export function Layout() {
  const { snap, session } = useTournament();
  const base = `/t/${snap.tournament.slug}`;
  const { pathname } = useLocation();
  const staff = pathname.startsWith(`${base}/admin`) || pathname.startsWith(`${base}/zapisnik`);
  const picker = !staff && snap.categories.length > 0;

  return (
    <div className={`flex min-h-dvh flex-col ${picker ? '[--zaglavlje:calc(env(safe-area-inset-top)+112px)]' : '[--zaglavlje:calc(env(safe-area-inset-top)+64px)]'}`}>
      {source.mode === 'demo' && (
        <div className="on-color bg-ink px-4 py-1 text-center text-t1 font-semibold text-white">Demo: podaci su samo na ovom uređaju</div>
      )}
      <header className="app-header sticky top-0 z-20 pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-16 max-w-xl items-center gap-2 px-4">
          <NavLink to="/" aria-label="Svi turniri Cataleya Cupa" className="-ml-2 grid size-10 shrink-0 place-items-center rounded-full">
            <Icon name="back" className="size-6" />
          </NavLink>
          <NavLink to={base} className="flex min-w-0 flex-1 items-center gap-2">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-paper">
              <Emblem className="size-8" />
            </span>
            <span className="heading line-clamp-2 text-t4">{snap.tournament.name}</span>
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
        {picker && <CategoryPicker />}
      </header>

      <main className="mx-auto w-full max-w-xl flex-1 px-4 pb-36 pt-4">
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
    <nav aria-label="Godišta" className="no-scrollbar mx-auto flex h-12 max-w-xl overflow-x-auto px-2">
      {cats.map((c) => {
        const on = c.id === categoryId;
        return (
          <button
            key={c.id}
            type="button"
            onClick={() => setCategoryId(c.id)}
            aria-pressed={on}
            className={`relative grid min-w-16 flex-1 place-items-center text-t3 font-semibold ${on ? 'text-white' : 'text-muted'}`}
          >
            <span className="whitespace-nowrap px-2">{c.name}</span>
            {on && <span className="absolute inset-x-4 bottom-0 h-1 rounded-t-full bg-paper" />}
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
    <nav className="fixed inset-x-0 bottom-0 z-30 donji-izbornik pb-[env(safe-area-inset-bottom)]">
      <SponsorBar />
      <div className="mx-auto grid max-w-xl grid-cols-5 border-t border-line">
        {items.map((it) => (
          <NavLink
            key={it.to}
            to={it.to}
            end={it.end}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 pb-2 pt-2 text-t1 font-semibold transition ${isActive ? 'text-brand-soft' : 'text-muted'}`
            }
          >
            {({ isActive }) => (
              <>
                <Icon name={isActive && it.icon === 'star' ? 'star-fill' : it.icon} className="size-6" />
                {it.label}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

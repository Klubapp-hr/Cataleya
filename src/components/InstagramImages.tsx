import { useEffect, useState } from 'react';
import { Sheet } from '../admin/kit';
import { shareOrSave } from '../lib/shareImage';
import { Button, Icon } from './ui';

/** Pregled gotovih slika za Instagram s gumbom za dijeljenje ili spremanje. */
export function InstagramSheet({ title, make, fileBase, onClose }: {
  title: string; make: () => Promise<Blob[]>; fileBase: string; onClose(): void;
}) {
  const [blobs, setBlobs] = useState<Blob[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const urls = blobs?.map((b) => URL.createObjectURL(b)) ?? [];
  useEffect(() => {
    let off = false;
    make().then((b) => { if (!off) setBlobs(b); }).catch((e) => setError(e instanceof Error ? e.message : 'Slika nije napravljena.'));
    return () => { off = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => () => urls.forEach((u) => URL.revokeObjectURL(u)), [urls]);
  const name = (i: number) => `${fileBase}${blobs && blobs.length > 1 ? `-${i + 1}` : ''}.png`;
  return (
    <Sheet title={title} onClose={onClose}>
      {error && <p className="text-[14px] font-semibold text-live">{error}</p>}
      {!blobs && !error && <p className="py-10 text-center text-[14px] text-muted">Slažem sliku…</p>}
      {blobs && (
        <div className="space-y-4">
          {urls.map((u, i) => (
            <div key={u} className="space-y-2">
              <img src={u} alt={`Slika ${i + 1}`} className="w-full rounded-xl ring-1 ring-line" />
              <Button className="w-full" onClick={async () => setDone((await shareOrSave(blobs[i], name(i))) === 'shared' ? 'Podijeljeno.' : 'Spremljeno u Preuzimanja.')}>
                <Icon name="share" className="size-4" /> {blobs.length > 1 ? `Podijeli / spremi sliku ${i + 1}` : 'Podijeli / spremi'}
              </Button>
            </div>
          ))}
          {blobs.length > 1 && (
            <Button variant="ghost" className="w-full" onClick={async () => { for (const [i, b] of blobs.entries()) await shareOrSave(b, name(i)); setDone('Sve slike su spremljene.'); }}>
              Spremi sve ({blobs.length})
            </Button>
          )}
          {done && <p className="text-center text-[13px] font-semibold text-ok">{done}</p>}
        </div>
      )}
    </Sheet>
  );
}

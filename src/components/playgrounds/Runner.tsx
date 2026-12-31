import { useState, type ReactNode } from 'react';

const cache: Record<string, Promise<void> | undefined> = {};
export const loadScript = (src: string) => (cache[src] ??= new Promise<void>((resolve, reject) => {
  const script = document.createElement('script');
  script.src = src;
  script.onload = () => resolve();
  script.onerror = () => { delete cache[src]; script.remove(); reject(new Error('load failed')); };
  document.head.append(script);
}));

export const fallback = (note: string, expected: string) => (
  <><p className="text-orange-300">{note} Expected output:</p><pre>{expected}</pre></>
);

export default function Runner({ label, initial, run }: { label: string; initial: string; run: (code: string) => Promise<ReactNode> }) {
  const [code, setCode] = useState(initial);
  const [output, setOutput] = useState<ReactNode>(null);
  const [busy, setBusy] = useState(false);
  return (
    <div className="glass space-y-2 p-4">
      <textarea value={code} onChange={(e) => setCode(e.target.value)} aria-label="Code editor" spellCheck={false} autoCapitalize="off"
        rows={Math.min(16, initial.split('\n').length + 1)} className="w-full rounded-lg border border-white/10 bg-black/50 p-3 font-mono text-sm" />
      <button disabled={busy} onClick={async () => { setBusy(true); setOutput(await run(code)); setBusy(false); }} className="chip chip-on">
        {busy ? 'Running…' : label}
      </button>
      <button onClick={() => { setCode(initial); setOutput(null); }} className="chip">Reset code</button>
      <div role="status" className="overflow-x-auto text-sm">{output}</div>
    </div>
  );
}
